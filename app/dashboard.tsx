"use client"
import {useState,useLayoutEffect,useRef} from "react"
import {ChartNoAxesCombined,LayoutDashboard,ChartColumn,Lightbulb,Database,BookOpen,Table2,ListChecks,Gauge,LogOut,Wallet,Users,ShoppingBag} from "lucide-react"
import {ResponsiveContainer,LineChart,BarChart,Line,Bar,XAxis,YAxis,CartesianGrid,Tooltip} from "recharts"
import type sample from "./sample.json"

const pages=["ภาพรวม","รายละเอียด","ข้อค้นพบ","การเตรียมข้อมูล","พจนานุกรมข้อมูล","ตารางข้อมูล","หลักฐานตามเกณฑ์","ประสิทธิภาพ"]
const icons=[LayoutDashboard,ChartColumn,Lightbulb,Database,BookOpen,Table2,ListChecks,Gauge]
const format=(v:number)=>v.toLocaleString("th-TH")
type Row=(string|number)[]
function Grid({head,rows,sort}:{head:string[],rows:Row[],sort?:(i:number)=>void}){
 return <div className="overflow-auto"><table><thead><tr>{head.map((h,i)=><th key={h}>{sort?<button onClick={()=>sort(i)}>{h} ↕</button>:h}</th>)}</tr></thead>
 <tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{typeof v==="number"?format(v):v}</td>)}</tr>)}</tbody></table></div>
}
export default function Dashboard({data,logout}:{data:typeof sample,logout:()=>Promise<void>}){
 const [page,go]=useState(0),[region,select]=useState(0),[query,search]=useState(""),[asc,toggle]=useState(true),[col,column]=useState(0),[ms,setMs]=useState("")
 const start=useRef<number|null>(null)
 useLayoutEffect(()=>{if(start.current!==null){setMs((performance.now()-start.current).toFixed(2));start.current=null}},[region])
 const c=data.cases[region]
 const months=data.months.map((name,i)=>({name,value:c.trend[i]}))
 const bars=data.categories.map((name,i)=>({name,value:c.bars[i]}))
 const rows=months.filter(m=>m.name.includes(query.trim())).sort((a,b)=>(asc?1:-1)*(col?a.value-b.value:data.months.indexOf(a.name)-data.months.indexOf(b.name))).map(m=>[m.name,m.value])
 const head=["เดือน","ยอดขาย (บาท)"]
 function clear(){select(0);search("");toggle(true)}
 async function download(excel:boolean){
 const output=[["ข้อมูลทดสอบ",c.region,data.stamp],head,...rows]
 if(excel){
 const write=(await import("write-excel-file/browser")).default
 await write(output.map(r=>r.map(value=>typeof value==="number"?{type:Number,value}:{type:String,value}))).toFile("sample.xlsx")
 }else{
 const a=document.createElement("a")
 a.href=URL.createObjectURL(new Blob(["\uFEFF"+output.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n")],{type:"text/csv"}))
 a.download="sample.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }}
 function note(i:number){return <div className="note">{data.notes[i].map((s,j)=><p key={s}><b>{["พบว่า","ความหมาย","ขั้นต่อไป"][j]}</b> {s}</p>)}</div>}
 const axes=<><CartesianGrid vertical={false} strokeDasharray="4 4"/><YAxis domain={[0,"auto"]} width={72} tickFormatter={format}/><XAxis dataKey="name" interval={0}/><Tooltip formatter={v=>[format(Number(v)),"ยอดขาย (บาท)"]}/></>
 return <div className="shell"><aside><strong className="brand"><ChartNoAxesCombined/> Vista</strong>
 <nav>{pages.map((p,i)=>{const Icon=icons[i];return <button key={p} className={i===page?"active":""} onClick={()=>go(i)}><Icon size={19}/>{p}</button>})}</nav>
 <form action={logout}><button><LogOut size={18}/>ออกจากระบบ</button></form></aside>
 <main><header><span>ข้อมูลทดสอบ</span><p>ข้อมูลถึง: {data.stamp}</p></header>
 {page!==0&&<button onClick={()=>go(0)}>← กลับภาพรวม</button>}
 <section><h1>{page===0?"ภาพรวมยอดขาย":pages[page]}</h1>
 {[0,1,2,5,7].includes(page)&&<div className="flex gap-2"><select aria-label="ภูมิภาค" value={region} onChange={e=>{start.current=performance.now();select(+e.target.value);search("")}}>{data.cases.map((x,i)=><option key={i} value={i}>{x.region}</option>)}</select><button onClick={clear}>ล้างตัวกรอง</button></div>}</section>
 {page===0&&<div className="cards">{[Wallet,ShoppingBag,Users].map((Icon,i)=><article key={i} className="panel"><Icon/><p>{["ยอดขาย (บาท)","คำสั่งซื้อ","ลูกค้า"][i]}</p><strong>{format([c.sales,c.orders,c.customers][i])}</strong></article>)}</div>}
 {page<2&&<div className="charts">{[0,1].map(i=><article key={i} className="panel"><h2>{i?"ยอดขายตามหมวด (บาท)":"ยอดขายรายเดือน (บาท)"}</h2>
 <ResponsiveContainer width="100%" height={255}>{i?<BarChart data={bars}>{axes}<Bar dataKey="value" fill="#097e72" radius={[7,7,0,0]}/></BarChart>:<LineChart data={months} margin={{right:20}}>{axes}<Line dataKey="value" stroke="#405cdf" strokeWidth={3} dot={{r:4}}/></LineChart>}</ResponsiveContainer>
 {note(i)}<button className="primary" onClick={()=>go(page?5:1)}>{page?"ดูตารางรายเดือน":"ดูรายละเอียด"} →</button></article>)}</div>}
 {page===1&&<article className="panel"><Grid head={["หมวดสินค้า",head[1]]} rows={bars.map(x=>[x.name,x.value])}/></article>}
 {page>=2&&<article className="panel">
 {page===2&&data.notes.map((_,i)=><div key={i}><h2>{i?"หมวดสินค้า":"แนวโน้มรายเดือน"}</h2>{note(i)}</div>)}
 {page===3&&<Grid head={["ปัญหา","บันทึกการตัดสินใจ","ก่อน","หลัง"]} rows={data.prep}/>}
 {page===4&&<Grid head={["ฟิลด์","ความหมาย"]} rows={[["region","ภูมิภาค"],["sales","ยอดขาย (บาท)"],["orders","จำนวนคำสั่งซื้อ"],["customers","จำนวนลูกค้าไม่ซ้ำ"],["trend","ยอดขายตามลำดับ months"],["bars","ยอดขายตามลำดับ categories"]]}/>}
 {page===5&&<><section><input placeholder="ค้นหาเดือน เช่น มิ.ย." aria-label="ค้นหาเดือน" value={query} onChange={e=>search(e.target.value)}/><button disabled={!rows.length} onClick={()=>download(false)}>CSV</button><button disabled={!rows.length} onClick={()=>download(true)}>Excel</button><button onClick={()=>window.print()}>พิมพ์ / PDF</button></section>
 {rows.length?<Grid head={head} rows={rows} sort={i=>{toggle(i===col?!asc:true);column(i)}}/>:<p>ไม่มีข้อมูล <button onClick={clear}>ล้างตัวกรอง</button></p>}</>}
 {page===6&&[["3.5.3",0],["3.5.4",5],["3.5.5",-1],["3.5.6",7]].map(([n,i])=><div key={n}>{n} {i===-1?"ออกจากระบบเพื่อทดสอบ Login · รันสำรองด้วย start.bat":<button onClick={()=>go(+i)}>{pages[+i]} →</button>}</div>)}
 {page===7&&<><h2>{ms?ms+" ms":"เปลี่ยนภูมิภาคเพื่อจับเวลา"}</h2><p>วัดจากการเลือกจน React อัปเดต DOM ก่อนวาดหน้าจอ เว็บเลือกข้อมูลสรุปล่วงหน้าจาก JSON ในเบราว์เซอร์</p><p>Lighthouse · ยังไม่มีผลวัด</p></>}
 </article>}</main></div>
}
