const assert = require('node:assert/strict');

// Reuse temporary authenticated users and cleanup from campaigns.local.cjs.
module.exports = async function testCollaborations({a,b,creator,other,creatorId,otherId,request,draft}) {
  const call = (cookie,method,path,body,status) =>
    request(cookie,method,path,body,status,'/collaborations');
  const create = (body,status=201) => call(a,'POST','',body,status);
  const list = cookie => call(cookie,'GET','');
  const decide = (cookie,id,action,status=200,extra={}) =>
    call(cookie,'PATCH','/'+id,{action,...extra},status);

  const base = {...draft, startDate:'2025-01-01',endDate:'2099-01-31',budget:1000};
  const {id:campaignId} = await request(a,'POST','',base,201);
  const update = (status,code=200) => request(a,'PATCH','/'+campaignId,{status},code);
  const offer = {campaignId,creatorId,deadline:'2099-01-21',fee:600,service:'1 Reel',platform:'instagram',brief:base.brief};
  await call('','GET','',undefined,401);
  await call(creator,'POST','',offer,403);
  await call(b,'POST','',offer,404);
  await create(offer,409);
  await update('active');
  await update('paused');
  await create(offer,409);
  await update('active');
  for(const invalid of [{fee:299},{brief:'mic'},{service:' '},{platform:'youtube'},{deadline:'2100-01-01'},{deadline:'2025-01-02'}])
    await create({...offer,...invalid},400);
  const ai = await request(a,'POST','',{...base,type:'ai_ads',status:'active'},201);
  await create({...offer,campaignId:ai.id},409);
  const first = await create(offer);
  await create({...offer,fee:300},409);
  await create({...offer,creatorId:otherId},409);
  await update('completed',409);
  assert.deepEqual(await list(b),[]);
  assert.deepEqual(await list(other),[]);
  assert.equal((await list(creator))[0].id,first.id);
  await decide(a,first.id,'accept',403);
  await decide(other,first.id,'accept',404);
  await decide(b,first.id,'cancel',404);
  await decide(creator,first.id,'decline');
  const second = await create(offer);
  await decide(a,second.id,'cancel');
  await decide(creator,second.id,'accept',409);
  const {id} = await create(offer);
  await decide(creator,id,'accept');
  await decide(a,id,'cancel',409);
  await decide(a,id,'approve',409);
  await decide(creator,id,'submit',400,{delivery:'http://example.com'});
  await decide(creator,id,'submit',200,{delivery:'https://example.com/v1'});
  await decide(a,id,'revise',400,{feedback:'  '});
  await decide(a,id,'revise',200,{feedback:'Subtitrări'});
  await decide(creator,id,'submit',200,{delivery:'https://example.com/v2'});
  await decide(a,id,'approve');
  await decide(a,id,'approve',409);
  const item = (await list(creator)).find(c=>c.id===id);
  assert.equal(item.status,'completed');
  assert.equal(item.delivery,'https://example.com/v2');
  assert.equal(item.feedback,'Subtitrări');
  await create(offer,409);
  await update('completed');
  await create({...offer,fee:300},409);
  console.log('Collaboration API checks passed');
};
