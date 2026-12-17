"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sun, Moon, CircleHelp } from "lucide-react";
import { Popover } from "radix-ui";

export function ThemeSwitch() {
  const [dark, set] = useState(false);
  useEffect(() => {
    let enabled = document.documentElement.classList.contains("night");
    try {
      enabled = localStorage.getItem("vista-theme") === "dark";
    } catch {}
    document.documentElement.classList.toggle("night", enabled);
    set(enabled);
  }, []);
  return (
    <Button
      type="button"
      className="theme-switch"
      variant="outline"
      aria-pressed={dark}
      onClick={() => {
        document.documentElement.classList.toggle("night", !dark);
        set(!dark);
        try {
          localStorage.setItem("vista-theme", dark ? "light" : "dark");
        } catch {}
      }}
    >
      {dark ? <Sun /> : <Moon />}
      {dark ? "โหมดสว่าง" : "โหมดมืด"}
    </Button>
  );
}

const definitions: Record<string, string> = {
  BMI: "ดัชนีมวลกาย แสดงความสัมพันธ์ระหว่างน้ำหนักกับส่วนสูง",
  HDL_chole: "HDL คือคอเลสเตอรอลที่อยู่ในไลโปโปรตีนความหนาแน่นสูง",
  LDL_chole: "LDL คือคอเลสเตอรอลที่อยู่ในไลโปโปรตีนความหนาแน่นต่ำ",
  P75: "เปอร์เซ็นไทล์ที่ 75 เป็นตำแหน่งในชุดข้อมูลอ้างอิงที่ใช้กำหนดธงทางสถิติ ไม่ใช่เกณฑ์วินิจฉัยโรค",
  P90: "เปอร์เซ็นไทล์ที่ 90 เป็นตำแหน่งในชุดข้อมูลอ้างอิงที่ใช้กำหนดธงทางสถิติ",
  SBP: "ความดันโลหิตขณะหัวใจบีบตัว",
  DBP: "ความดันโลหิตขณะหัวใจคลายตัว",
  BLDS: "ระดับน้ำตาลในเลือด",
  waistline: "เส้นรอบเอว",
  tot_chole: "คอเลสเตอรอลรวม",
  triglyceride: "ไตรกลีเซอไรด์",
  hemoglobin: "ฮีโมโกลบิน",
  serum_creatinine: "ครีอะตินีนในซีรัม",
  SGOT_AST: "เอนไซม์ AST",
  SGOT_ALT: "เอนไซม์ ALT",
  gamma_GTP: "เอนไซม์แกมมา จีทีพี",
};
export function Term({ name }: { name: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        className="term"
        aria-label={"คำอธิบาย " + name}
        title={definitions[name]}
      >
        {name}
        <CircleHelp size={14} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="definition"
          sideOffset={6}
          collisionPadding={12}
          aria-label={name}
        >
          {definitions[name]}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
