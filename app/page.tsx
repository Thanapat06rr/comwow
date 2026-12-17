import {cookies} from "next/headers"
import {createHmac, timingSafeEqual, createHash} from "node:crypto"
import {redirect} from "next/navigation"
import Dashboard from "./dashboard"
import data from "./sample.json"
import {ChartNoAxesCombined} from "lucide-react"

function sign(time:string){
 return createHmac("sha256",process.env.DASH_PASSWORD!).update(JSON.stringify([process.env.DASH_USER,time])).digest("hex")
}
function equal(a:string,b:string){
 const hash=(s:string)=>createHash("sha256").update(s).digest()
 return timingSafeEqual(hash(a),hash(b))
}
async function login(form:FormData){
 "use server"
 const {DASH_USER:user,DASH_PASSWORD:password}=process.env
 if(!user||!password||!equal(String(form.get("password")),password)||form.get("user")!==user) redirect("/?invalid=1")
 const time=String(Date.now()+28800000)
 ;(await cookies()).set("vista",time+"."+sign(time),{httpOnly:true,sameSite:"lax",secure:!!process.env.VERCEL,maxAge:28800,path:"/"})
 redirect("/")
}
async function logout(){
 "use server"
 ;(await cookies()).delete("vista")
 redirect("/")
}
export default async function Page({searchParams}:{searchParams:Promise<{invalid?:string}>}){
 const [time,token]=(await cookies()).get("vista")?.value.split(".")??[]
 const ready=!!(process.env.DASH_USER&&process.env.DASH_PASSWORD)
 if(ready&&Number(time)>Date.now()&&token&&equal(token,sign(time)))
 return <Dashboard data={data} logout={logout}/>
 return <main className="login"><form action={login} className="panel grid gap-5">
 <strong className="brand"><ChartNoAxesCombined/> Vista</strong>
 <div><h1>เข้าสู่ระบบ</h1><p>แดชบอร์ดวิเคราะห์ยอดขาย · ข้อมูลทดสอบ</p></div>
 <label>ชื่อผู้ใช้<input name="user" autoComplete="username" required/></label>
 <label>รหัสผ่าน<input type="password" name="password" autoComplete="current-password" required/></label>
 {!ready?<p role="alert">กรุณาตั้งค่า DASH_USER และ DASH_PASSWORD บนเซิร์ฟเวอร์</p>:(await searchParams).invalid&&<p role="alert">ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง</p>}
 <button className="primary" disabled={!ready}>เข้าสู่ระบบ</button></form></main>
}
