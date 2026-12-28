import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../src/app.js',import.meta.url),'utf8')
const functions=source.slice(source.indexOf('function recoveryAccessToken('),source.indexOf('function login('))
const jwt='synthetic.header.signature'
function fixture({hash='',owner=true,passwordStatus=200,recoverStatus=200,throwRecover=false}={}){
 const requests=[],scrubs=[],layouts=[],status={textContent:''},button={disabled:false},cancel={},form={values:{email:'fixture@example.invalid',password:'Synthetic-passphrase-123',repeat:'Synthetic-passphrase-123'},reset(){this.values={}},querySelector(q){return q==='output'?status:q==='button'?button:cancel}}
 const sessionStorage={folioToken:'existing-session'}
 const context={URLSearchParams,AbortSignal,config:{url:'https://fixture.example.invalid',key:'sb_publishable_fixture'},location:{hash,origin:'https://fixture-portfolio.example.invalid'},history:{replaceState(_a,_b,path){scrubs.push(path);context.location.hash=''}},sessionStorage,token:'existing-session',document:{querySelector(){return form}},layout(html,title){layouts.push({html,title})},go(path){layouts.push({title:path})},FormData:class{constructor(form){this.values=form.values}get(k){return this.values[k]}*[Symbol.iterator](){yield* Object.entries(this.values)}},fetch:async(url,options)=>{requests.push({url,options,scrubbed:scrubs.length>0});if(url.includes('/recover?')){if(throwRecover)throw Error('Network unavailable');return {ok:recoverStatus===200,status:recoverStatus}}if(url.includes('/rpc/folio_admin'))return {ok:true,json:async()=>owner};if(url.endsWith('/auth/v1/user'))return {ok:passwordStatus===200,status:passwordStatus};if(url.includes('/logout?'))return {ok:true,status:204};throw Error('Unexpected endpoint')}}
 runInNewContext(functions+'\nthis.recoveryAccessToken=recoveryAccessToken;this.forgotPassword=forgotPassword;this.resetPassword=resetPassword;',context)
 return {context,requests,scrubs,layouts,status,button,form,sessionStorage}
}
test('accept strictly typed recovery fragments and reject ambiguous or malformed tokens',()=>{
 const {context:c}=fixture()
 assert.equal(c.recoveryAccessToken('#type=recovery&access_token='+jwt+'&refresh_token=ignored'),jwt)
 for(const invalid of ['','#type=signup&access_token='+jwt,'#type=recovery&type=signup&access_token='+jwt,'#type=recovery&access_token='+jwt+'&access_token=duplicate.value.token','#type=recovery&access_token=invalid','#type=recovery&access_token='+jwt+'&error_code=expired','#type=recovery&access_token=a.b.c%0A'])assert.equal(c.recoveryAccessToken(invalid),'')
})
test('forgot password uses fixed callback and identical generic message for server outcomes',async()=>{
 const outputs=[]
 for(const recoverStatus of [200,400,429,500]){
  const f=fixture({recoverStatus});f.context.forgotPassword();await f.form.onsubmit({preventDefault(){}});outputs.push(f.status.textContent)
  assert.equal(f.requests.length,1);assert.equal(f.requests[0].url,'https://fixture.example.invalid/auth/v1/recover?redirect_to='+encodeURIComponent('https://fixture-portfolio.example.invalid/admin/reset-password'));assert.equal(f.requests[0].options.method,'POST');assert.equal(f.requests[0].options.headers.Authorization,undefined);assert.equal(JSON.parse(f.requests[0].options.body).email,'fixture@example.invalid')
 }
 assert.equal(new Set(outputs).size,1);assert.match(outputs[0],/If this email is eligible/)
})
test('callback scrubs URL before requests, verifies owner and refuses non-owner sessions',async()=>{
 const f=fixture({hash:'#type=recovery&access_token='+jwt+'&refresh_token=discarded',owner:false});await f.context.resetPassword();assert.equal(f.scrubs[0],'/admin/reset-password');assert.equal(f.context.location.hash,'');assert.equal(f.sessionStorage.folioToken,undefined);assert.equal(f.requests.length,1);assert.equal(f.requests[0].scrubbed,true);assert.match(f.layouts.at(-1).title,/unavailable/i)
 const bad=fixture({hash:'#type=signup&access_token='+jwt});await bad.context.resetPassword();assert.equal(bad.requests.length,0);assert.equal(bad.scrubs.length,1)
})
test('only matching strong password reaches owner-verified update; recovery token is never stored',async()=>{
 const f=fixture({hash:'#type=recovery&access_token='+jwt});await f.context.resetPassword();f.form.values={password:'short',repeat:'short'};await f.form.onsubmit({preventDefault(){}});assert.equal(f.requests.length,1);assert.match(f.status.textContent,/matching passwords/)
 f.form.values={password:'Synthetic passphrase 123!',repeat:'Synthetic passphrase 123!'};await f.form.onsubmit({preventDefault(){}})
 assert.deepEqual(f.requests.map(x=>x.options.method),['POST','POST','PUT','POST']);assert.match(f.requests[2].url,/\/auth\/v1\/user$/);assert.equal(f.requests[2].options.headers.Authorization,'Bearer '+jwt);assert.match(f.requests[3].url,/logout\?scope=local$/);assert.equal(f.sessionStorage.folioToken,undefined);assert.match(f.layouts.at(-1).title,/Password updated/)
})
test('expired recovery on password update does not report success',async()=>{
 const f=fixture({hash:'#type=recovery&access_token='+jwt,passwordStatus:401});await f.context.resetPassword();await f.form.onsubmit({preventDefault(){}});assert.match(f.layouts.at(-1).title,/unavailable/i);assert.equal(f.sessionStorage.folioToken,undefined);assert.equal(f.requests.length,3)
})
