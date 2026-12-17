import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const password=crypto.randomUUID()
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3177'],{windowsHide:true,env:{...process.env,DASH_USER:'tester',DASH_PASSWORD:password},stdio:'inherit'})
const url='http://127.0.0.1:3177'
try{
 await new Promise(resolve=>setTimeout(resolve,3000))
 const html=await (await fetch(url)).text()
 assert(!html.includes('dashboard-v1'))
 const action=html.match(/name="(\$ACTION_ID_[^"]+)"/)[1]
 for(const value of [crypto.randomUUID(),password]){
 const body=new FormData()
 body.set(action,'');body.set('user','tester');body.set('password',value)
 const res=await fetch(url,{method:'POST',body,headers:{origin:url},redirect:'manual'})
 const cookie=res.headers.get('set-cookie')
 if(value!==password){assert(!cookie);assert.match(res.headers.get('location'),/invalid/);continue}
 assert(cookie)
 const home=await (await fetch(url,{headers:{cookie:cookie.split(';')[0]}})).text()
 assert(home.includes('202,159'))
 console.log('Login smoke passed')
 }
}finally{server.kill()}
