import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicModel,safeHttps} from '../src/portfolio-model.js';
const record=(id,kind,status,category='Research',extra={})=>({id,kind,published:true,portfolio_verified:true,portfolio_meta:{status,category},...extra});
test('verified public academic counts do not include drafts or unverified records',()=>{
 let result=publicModel([record('1','publications','Accepted'),record('2','publications','Accepted'),record('3','publications','Accepted'),record('4','projects','Published','Dataset'),record('5','publications','Proposal'),record('6','publications','Published','Research',{portfolio_verified:false}),record('7','publications','Accepted','Research',{published:false})]);
 assert.deepEqual(result.stats,{accepted:3,published:0,datasets:1}); assert.equal(result.items.length,4);
});
test('sections require explicit approved status',()=>{
 assert.deepEqual(publicModel([], [{title:'public',published:true,verified:true},{title:'private',published:false,verified:true},{title:'unverified',published:true,verified:false}]).sections.map(x=>x.title),['public']);
});
test('safe HTTPS rejects credentials and scripts',()=>{
 assert.equal(safeHttps('javascript:alert(1)'),''); assert.equal(safeHttps('https://u:p@example.org'),''); assert.equal(safeHttps('https://example.org:8888'),''); assert.equal(safeHttps('https://example.org'),'https://example.org/');
});
