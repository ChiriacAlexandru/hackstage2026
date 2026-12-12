const assert = require('node:assert/strict');

module.exports = async function testLicenses({a,b,creator,other,creatorId,request}) {
  const call = (cookie,method,path,body,status) => request(cookie,method,path,body,status,'/licenses');
  const offer = {creatorId,product:'Ser Luna',territory:'România',channel:'Instagram',
    image:true,voice:true,fee:750,starts:'2099-01-10',ends:'2099-01-31'};
  const create = (data,status=201) => call(a,'POST','',data,status);
  const list = cookie => call(cookie,'GET','');
  await call('','GET','',undefined,401);
  await call(creator,'POST','',offer,403);
  for (const invalid of [{fee:499},{image:false,voice:false},{ends:'2099-01-09'},{channel:'TV'}])
    await create({...offer,...invalid},400);
  await create(offer);
  const [{id,status}] = await list(creator);
  assert.equal(status,'pending');
  assert.deepEqual(await list(b),[]);
  assert.deepEqual(await list(other),[]);
  const consent = (cookie,action,expected=200,extra={}) =>
    call(cookie,'PATCH','/'+id,{action,image:true,voice:true,terms:true,...extra},expected);
  await consent(a,'accept',403);
  await consent(other,'accept',404);
  await consent(creator,'accept',409,{voice:false});
  await consent(creator,'accept',409,{terms:false});
  await consent(creator,'accept');
  assert.equal((await list(a))[0].status,'scheduled');
  await consent(creator,'revoke');
  await consent(creator,'accept',409);
  assert.equal((await list(a))[0].status,'revoked');
  await create({...offer,voice:false});
  const pending = (await list(creator)).find(l=>l.status==='pending');
  await call(creator,'PATCH','/'+pending.id,{action:'decline',image:false,voice:false,terms:false});
  assert.equal((await list(a)).find(l=>l.id===pending.id).status,'declined');
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bucharest'}).format(new Date());
  await create({...offer,starts:today,ends:today});
  const active = (await list(creator)).find(l=>l.status==='pending');
  await call(creator,'PATCH','/'+active.id,{action:'accept',image:true,voice:true,terms:true});
  assert.equal((await list(a)).find(l=>l.id===active.id).status,'active');
  console.log('License API checks passed');
};
