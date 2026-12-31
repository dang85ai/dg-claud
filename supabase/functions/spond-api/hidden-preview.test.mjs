import assert from 'node:assert/strict';
import { connectionAction } from './core.mjs';
import { runSync } from './sync.mjs';
const group = '00000000000000000000000000000001';
let requestedHidden = [];
const fetcher = async (url) => {
  const address = new URL(url);
  if (address.pathname.endsWith('/auth2/login')) return Response.json({accessToken:{token:'test-only-token'}});
  if (address.pathname.endsWith('/groups/')) return Response.json([{id:group,name:'Test team'}]);
  requestedHidden.push(address.searchParams.get('includeHidden'));
  return Response.json([{id:'test-event',heading:'Practice',startTimestamp:'2027-01-01T17:00:00Z',groupId:group,cancelled:false}]);
};
const credentials = {email:'test@example.invalid',password:'test-only'};
await connectionAction({action:'preview',group_id:group},credentials,fetcher);
const hidden = await connectionAction({action:'preview',group_id:group,include_hidden:true},credentials,fetcher);
assert.equal(hidden.read_only,true);
assert.equal(hidden.includes_hidden,true);
const rpcCalls = [];
const client = {rpc:async (name) => {
  rpcCalls.push(name);
  if(name==='spond_sync_claim') return {data:{lease_id:'test-lease',group_id:group}};
  return {data:{}};
}};
await runSync(client,credentials,fetcher);
assert.deepEqual(requestedHidden,['false','true','false']);
assert.deepEqual(rpcCalls,['spond_sync_claim','spond_sync_apply']);
console.log('Hidden preview is opt-in; automatic/manual sync remains on the normal feed.');
