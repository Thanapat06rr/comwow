"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
export default function Password() {
  const [show, set] = useState(false);
  return (
    <div>
      <Label htmlFor="password">รหัสผ่าน</Label>
      <div className="field">
        <LockKeyhole />
        <Input
          id="password"
          type={show ? "text" : "password"}
          name="password"
          placeholder="กรอกรหัสผ่าน"
          autoComplete="current-password"
          required
        />
        <Button
          variant="ghost"
          type="button"
          aria-label={show ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          onClick={() => set(!show)}
        >
          {show ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </div>
  );
}
