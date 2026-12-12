const assert = require('node:assert/strict');
const {randomUUID} = require('node:crypto');

module.exports = async function testCredits({a,b,creator,request}) {
  const call = (cookie,method,path,body,status) => request(cookie,method,path,body,status,'/brand/credits');
  const get = cookie => call(cookie,'GET','');
  const buy = (packId,requestId,status=201) => call(a,'POST','/purchase',{packId,requestId},status);
  assert.equal((await get(a)).balance,0);
  await call('','GET','',undefined,401);
  await call(creator,'GET','',undefined,403);
  const id = randomUUID();
  await buy('unknown',id,400);
  const results = await Promise.all([buy('pack-s',id),buy('pack-s',id)]);
  assert.ok(results.every(result=>result.balance===50));
  assert.equal((await get(a)).ledger.length,1);
  await buy('pack-m',id,409);
  await Promise.all([buy('pack-m',randomUUID()),buy('pack-l',randomUUID())]);
  const result = await get(a);
  assert.equal(result.balance,700);
  assert.equal(result.ledger[0].balanceAfter,700);
  assert.deepEqual(result.ledger.map(item=>item.delta).sort((a,b)=>a-b),[50,170,480]);
  assert.equal((await get(b)).balance,0);
  console.log('Credit API checks passed');
};
