import 'reflect-metadata';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, digest, token } from '../src/security';
import { AuthGuard } from '../src/auth.guard';
test('password hashes have unique salts and reject incorrect passwords',async()=>{
 const a=await hashPassword('Password123'); const b=await hashPassword('Password123');
 assert.notEqual(a,b); assert.ok(await verifyPassword('Password123',a)); assert.equal(await verifyPassword('incorrect',a),false);
});
test('session tokens are random and stored as one-way hashes',()=>{
 const a=token();assert.match(a,/^[a-f0-9]{64}$/);assert.notEqual(a,token());assert.notEqual(a,digest(a));assert.equal(digest(a),digest(a));
});
test('role guard rejects access to the other portal',async()=>{
 const req:any={cookies:{hackstage_session:'session'}};
 const auth:any={authenticate:async()=>({id:'user-id',role:'creator'})};
 const reflector:any={getAllAndOverride:()=>['brand']};
 const ctx:any={switchToHttp:()=>({getRequest:()=>req}),getHandler:()=>null,getClass:()=>null};
 const guard=new AuthGuard(auth,reflector);
 await assert.rejects(guard.canActivate(ctx),/Forbidden/);
 reflector.getAllAndOverride=()=>['creator'];assert.equal(await guard.canActivate(ctx),true);assert.equal(req.user.id,'user-id');
});
