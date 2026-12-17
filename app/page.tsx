import { ThemeSwitch } from "./tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { redirect } from "next/navigation";
import Dashboard from "./dashboard";
import { health as data } from "@/lib/health";
import Landscape from "./landscape";
import Password from "./password";
import { ChartNoAxesCombined, UserRound, ArrowRight } from "lucide-react";

function sign(time: string) {
  return createHmac("sha256", process.env.DASH_PASSWORD!)
    .update(JSON.stringify([process.env.DASH_USER, time]))
    .digest("hex");
}
function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
async function login(form: FormData) {
  "use server";
  const { DASH_USER: user, DASH_PASSWORD: password } = process.env;
  if (
    !user ||
    !password ||
    !equal(String(form.get("password")), password) ||
    form.get("user") !== user
  )
    redirect("/?invalid=1");
  const time = String(Date.now() + 28800000);
  (await cookies()).set("vista", time + "." + sign(time), {
    httpOnly: true,
    sameSite: "lax",
    secure: !!process.env.VERCEL,
    maxAge: 28800,
    path: "/",
  });
  redirect("/");
}
async function logout() {
  "use server";
  (await cookies()).delete("vista");
  redirect("/");
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ invalid?: string }>;
}) {
  const [time, token] = (await cookies()).get("vista")?.value.split(".") ?? [];
  const ready = !!(process.env.DASH_USER && process.env.DASH_PASSWORD);
  if (ready && Number(time) > Date.now() && token && equal(token, sign(time)))
    return <Dashboard data={data} logout={logout} />;
  return (
    <main className="login">
      <div className="hero">
        <strong className="brand">
          <ChartNoAxesCombined /> Vista
        </strong>
        <div className="headline">
          มองเห็นภาพรวม
          <br />
          <em>เข้าใจข้อมูลสุขภาพ</em>
        </div>
        <Landscape />
      </div>
      <form action={login}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ThemeSwitch />
          <Badge className="badge">ร่างภายใน · อ้างอิงเท่านั้น</Badge>
        </div>
        <div>
          <h1>เข้าสู่ระบบ</h1>
          <p>เข้าสู่แดชบอร์ดสุขภาพ Vista Health</p>
        </div>
        <div>
          <Label htmlFor="user">ชื่อผู้ใช้</Label>
          <div className="field">
            <UserRound />
            <Input
              id="user"
              name="user"
              placeholder="กรอกชื่อผู้ใช้"
              autoComplete="username"
              required
            />
          </div>
        </div>
        <Password />
        {!ready ? (
          <p role="alert">กรุณาตั้งค่า DASH_USER และ DASH_PASSWORD บนเซิร์ฟเวอร์</p>
        ) : (
          (await searchParams).invalid && (
            <p role="alert">ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง</p>
          )
        )}
        <Button type="submit" className="primary" disabled={!ready}>
          เข้าสู่ระบบ <ArrowRight size={19} />
        </Button>
      </form>
    </main>
  );
}
