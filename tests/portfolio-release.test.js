import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const schema=read('../supabase/migrations/20261229000100_portfolio_redesign.sql');
const stage=read('../supabase/staging/portfolio_redesign_stage.sql');
const stageUnique=read('../supabase/staging/portfolio_redesign_stage_uniqueness.sql');
const productionUnique=read('../supabase/migrations/20261229000200_portfolio_uniqueness.sql');
const before=read('../supabase/release/backup-before-redesign.sql');
const reconcile=read('../supabase/release/reconcile-from-stage.sql');
// Reuse the synthetic-only fixture DDL from the schema test, not live user data.
const fixture=read('./portfolio-schema.test.js').match(/const fixture=`([\s\S]*?)`;/)?.[1];
assert.ok(fixture);
const release='begin;\n'+before+'\n'+schema.replace(/^begin;\s*$/m,'').replace(/^commit;\s*$/m,'')+'\n'+reconcile+'\n'+productionUnique+'\ncommit;';
const scalar=async(db,sql)=>(await db.query(sql)).rows[0];
const count=async(db,table,where='')=>Number((await scalar(db,`select count(*) as n from ${table} ${where}`)).n);
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
async function init(){
 const db=new PGlite();
 await db.exec(fixture);
 // Existing fixture has two rows. Build 35 production rows in memory only.
 await db.exec(`insert into public.folio_items(id,kind,title,label,body,published)
 select ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,case when i<=107 then 'publications' else 'projects' end,
 'Original '||i,'Original label','Original body '||i,(i<119) from generate_series(100,132) i;`);
 await db.exec(stage);
 await db.exec(stageUnique);
 // Approved subset: 3 accepted papers, one dataset, six projects. All IDs
 // correspond to existing production records; no attachment copied across buckets.
 for(let i=100;i<110;i++){
  const paper=i<103,dataset=i===103,kind=paper?'publications':'projects';
  const meta=paper?{category:'Research',status:'Accepted',venue:'Fixture venue',authorship:'Fixture author'}:dataset?{category:'Dataset',status:'Published',license:'CC BY 4.0',record_count:100,variable_count:5}:{category:'Software',status:'Completed'};
  await db.query(`insert into public.folio_stage_items(id,kind,title,label,body,link,portfolio_meta,portfolio_verified,published)
   values($1,$2,$3,'Approved label','Approved body','https://example.org/source',$4,true,true)`,[id(i),kind,'Approved '+i,JSON.stringify(meta)]);
 }
 for(let i=0;i<16;i++)await db.query("insert into public.folio_stage_sections(id,kind,title,data,verified,published,sort_order) values($1,'skill',$2,'{\"items\":[\"Fixture skill\"]}',true,true,$3)",[id(400+i),'Section '+i,i]);
 await db.exec("insert into public.folio_stage_profile values(1,'Approved intro','Approved about','Approved teaching','Approved honors','Approved skills')");
 return db;
}
test('release transaction preserves 35 records, validates 10 approved and 16 sections, isolates backup',async()=>{
 const db=await init();
 try{
  await assert.rejects(db.exec("insert into public.folio_stage_items(kind,title,label,body) values('publications',' APPROVED 100 ','Fixture','Fixture')"),/duplicate key/);
  await assert.rejects(db.exec("insert into public.folio_stage_sections(kind,title,data) values('skill',' SECTION 0 ','{}')"),/duplicate key/);
  await db.exec("insert into public.folio_stage_sections(kind,title,data,verified,published) values('settings','Extra active settings','{}',true,true)");
  await assert.rejects(db.exec("insert into public.folio_stage_sections(kind,title,data,verified,published) values('settings','Second settings','{}',true,true)"),/duplicate key/);
  await db.exec("delete from public.folio_stage_sections where title='Extra active settings'");
  const beforeIDs=(await db.query('select id from public.folio_items order by id')).rows;
  await db.exec(release);
  assert.equal(await count(db,'public.folio_items'),35);
  assert.deepEqual((await db.query('select id from public.folio_items order by id')).rows,beforeIDs);
  assert.equal(await count(db,'public.folio_items','where published and portfolio_verified'),10);
  assert.equal(await count(db,'public.folio_items','where not published and not portfolio_verified'),25);
  assert.equal(await count(db,'public.folio_items',"where published and kind='publications' and portfolio_meta->>'status'='Accepted'"),3);
  assert.equal(await count(db,'public.folio_items',"where published and portfolio_meta->>'category'='Dataset' and portfolio_meta->>'status'='Published'"),1);
  assert.equal(await count(db,'public.folio_sections','where published and verified'),16);
  assert.equal(await count(db,'public.folio_items',"where not published and title like 'Approved %'"),0);
  assert.equal((await scalar(db,"select jsonb_array_length(prior_items) as n from folio_private.portfolio_redesign_backup_20261229")).n,35);
  assert.equal(Number((await scalar(db,"select count(*) as n from pg_constraint where conrelid='public.folio_items'::regclass and conname like 'folio_item_%' and not convalidated")).n),0);
  assert.equal(await count(db,"public.cv_revisions"),1,'existing CV history unchanged');
  assert.equal(await count(db,'public.folio_stage_items','where published and portfolio_verified'),10,'stage remains unchanged');
  await assert.rejects(db.exec("insert into public.folio_items(kind,title,label,body) values('publications',' APPROVED 100 ','Fixture','Fixture')"),/duplicate key/);
  await assert.rejects(db.exec("insert into public.folio_sections(kind,title,data) values('skill',' SECTION 0 ','{}')"),/duplicate key/);
  await db.exec("set role anon;set test.owner='no'");
  assert.equal(await count(db,'public.folio_items'),10);
  assert.equal(await count(db,'public.folio_sections'),16);
  await assert.rejects(db.query("select prior_items from folio_private.portfolio_redesign_backup_20261229"),/permission denied/);
 }finally{await db.close();}
});
test('release mismatch rolls back schema, backup and all changes atomically',async()=>{
 const db=await init();
 try{
  // Unpublish one stage item, then attempt release. Snapshot, schema and any
  // other changes must all roll back when reconciliation refuses the inventory.
  await db.exec(`update public.folio_stage_items set published=false where id='${id(100)}'`);
  const beforeRows=(await db.query("select id,published,title from public.folio_items order by id")).rows;
  await assert.rejects(db.exec(release),/Staging collection changed/);
  await db.exec('rollback;');
  assert.deepEqual((await db.query("select id,published,title from public.folio_items order by id")).rows,beforeRows);
  assert.equal((await scalar(db,"select to_regclass('public.folio_sections') as t")).t,null);
  assert.equal((await scalar(db,"select to_regclass('folio_private.portfolio_redesign_backup_20261229') as t")).t,null);
  assert.equal(await count(db,'public.folio_stage_items','where published and portfolio_verified'),9);
 }finally{await db.close();}
});
