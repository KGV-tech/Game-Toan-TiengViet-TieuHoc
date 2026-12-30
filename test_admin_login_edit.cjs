const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {stripTypeScriptTypes} = require('node:module');
const source = fs.readFileSync('supabase/functions/admin-users/index.ts','utf8').replace(/^import .*$/m,'');
let handler, caller='admin', taken=false, saved;
const admin={
  from() {
    let key;
    return {select(){return this},eq(k){key=k;return this},neq(){key='taken';return this},
      async maybeSingle(){
        return {data:key==='auth_user_id'?{role:caller}:key==='taken'?(taken?{id:2}:null):{id:1,role:'student',auth_user_id:'s1'}};
      }};
  },
  auth:{getUser:async()=>({data:{user:{id:'teacher'}}}),admin:{
    getUserById:async()=>({data:{user:{email:'hs01@game.local'}}}),
    updateUserById:async(id,fields)=>{
      assert.equal(id,'s1');
      saved=fields;
      return {data:{user:{email:fields.email}}};
    }
  }}
};
vm.runInNewContext(stripTypeScriptTypes(source),{Response,createClient:()=>admin,Deno:{env:{get:()=>''},serve:fn=>handler=fn}});
const send=async extra=>handler(new Request('https://example.invalid',{method:'POST',headers:{Authorization:'Bearer test'},
  body:JSON.stringify({action:'update_login',username:'hs01',previous_login:'hs01',student_id:1,login:'hs02',...extra})}));
(async()=>{
  caller='student';
  assert.equal((await send({})).status,403);
  caller='admin';
  assert.equal((await send({password:'short'})).status,422);
  assert.equal((await send({previous_login:'stale'})).status,409);
  taken=true;
  assert.equal((await send({})).status,409);
  assert.equal(saved,undefined);
  taken=false;
  assert.equal((await send({})).status,200);
  assert.ok(!('password' in saved));
  const result=await send({password:'demo-123'});
  assert.deepEqual(await result.json(),{ok:true,login:'hs02'});
  assert.equal(saved.email,'hs02@game.local');
  assert.equal(saved.password,'demo-123');
  assert.equal(saved.email_confirm,true);
})().catch(error=>{console.error(error);process.exitCode=1});
