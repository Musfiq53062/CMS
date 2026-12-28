import {test} from 'node:test';
import assert from 'node:assert/strict';
import {environmentPath} from '../src/portfolio-environment.js';
test('preview routes all content, CV history and storage away from production',()=>{
 for(const [path,expected] of [
  ['/rest/v1/folio_items?published=eq.true','/rest/v1/folio_stage_items?published=eq.true'],
  ['/rest/v1/folio_profile?id=eq.1','/rest/v1/folio_stage_profile?id=eq.1'],
  ['/rest/v1/cv_revisions','/rest/v1/folio_stage_cv_revisions'],
  ['/rest/v1/rpc/submit_portfolio_message','/rest/v1/rpc/folio_stage_submit_portfolio_message'],
  ['/storage/v1/object/authenticated/folio-files/example.pdf','/storage/v1/object/authenticated/folio-stage-files/example.pdf'],
  ['/storage/v1/object/folio-files','/storage/v1/object/folio-stage-files'],
  ['/rest/v1/rpc/folio_admin','/rest/v1/rpc/folio_admin']
 ]){assert.equal(environmentPath(path,true),expected);assert.equal(environmentPath(path,false),path)}
});
