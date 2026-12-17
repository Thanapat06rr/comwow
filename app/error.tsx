"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      โหลดข้อมูลไม่สำเร็จ{" "}
      <Button variant="ghost" onClick={reset}>
        ลองใหม่
      </Button>
    </main>
  );
}
