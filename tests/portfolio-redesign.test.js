import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portfolioMarkup } from '../src/portfolio-redesign.js';
const item=(id,kind,title,meta={},extra={})=>({id,kind,title,published:true,portfolio_verified:true,portfolio_meta:meta,...extra});
const profile={kind:'profile',title:'Profile',published:true,verified:true,data:{name:'Synthetic Candidate',intro:'<script>alert(1)</script>',cgpa:'3.90',interests:['ML']}};
const opts={sections:[profile,{kind:'social',title:'Malicious',published:true,verified:true,data:{url:'javascript:alert(1)'}}],items:[item('p','projects','Synthetic project',{category:'Software',status:'Completed',technologies:['Python']},{link:'https://example.org/project'}),item('r','publications','Accepted paper',{category:'Research',status:'Accepted'}),item('s','publications','Hidden draft',{category:'Research',status:'Proposal'}),item('u','publications','Unverified paper',{status:'Accepted'},{portfolio_verified:false})],submitContact:()=>{}};
test('eight public sections, approved content, and escaped markup',()=>{
 const {html,model}=portfolioMarkup(opts);
 for(const id of ['home','about','skills','projects','research','experience','education','contact'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/Synthetic project/);assert.match(html,/Accepted paper/);
 assert.doesNotMatch(html,/Hidden draft|Unverified paper|href="javascript:|<script>/);
 assert.match(html,/&lt;script&gt;/);assert.equal(model.stats.accepted,1);
});
test('approved direct detail routes and unavailable draft route',()=>{
 assert.match(portfolioMarkup(opts,'projects','p').html,/Synthetic project/);
 assert.match(portfolioMarkup(opts,'publications','s').html,/Entry unavailable/);
});
test('contact fields and labels present, no direct email address in fixture',()=>{
 const {html}=portfolioMarkup(opts);
 for(const id of ['name','email','subject','message'])assert.match(html,new RegExp('for="pr-contact-'+id+'"'));
 assert.match(html,/name="p_website"/);
});
test('conference landing link is labeled without implying direct publication evidence',()=>{
 const paper={id:'p',kind:'publications',title:'Fixture accepted paper',body:'Fixture',label:'Conference',link:'https://example.org/2026/',published:true,portfolio_verified:true,portfolio_meta:{category:'Research',status:'Accepted',venue:'Fixture Conference',authorship:'Second author'}};
 assert.match(portfolioMarkup({items:[paper]},'publications').html,/Conference website/);
});
