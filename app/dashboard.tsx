"use client";
import { Term, ThemeSwitch } from "./tools";
import Analysis from "./analysis";
import {
  HeartPulse,
  Activity,
  Columns2,
  Grid3X3,
  NotebookText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
} from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useState, useLayoutEffect, useRef } from "react";
import Landscape from "./landscape";
import {
  CalendarDays,
  RotateCcw,
  ChartNoAxesCombined,
  LayoutDashboard,
  ChartColumn,
  Lightbulb,
  Database,
  BookOpen,
  Table2,
  ListChecks,
  Gauge,
  LogOut,
  Files,
  ClipboardMinus,
  ClipboardCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { health } from "@/lib/health";

const pages = [
  "ภาพรวม",
  "รายละเอียด",
  "ข้อค้นพบ",
  "คุณภาพและการเตรียมข้อมูล",
  "พจนานุกรมข้อมูล",
  "ตารางสรุป",
  "หลักฐานตามเกณฑ์",
  "ประสิทธิภาพ",
  "ตัวชี้วัดสุขภาพ",
  "วิเคราะห์พฤติกรรม",
  "เปรียบเทียบกลุ่ม",
  "ความสัมพันธ์",
  "สรุปผู้บริหาร",
];
const icons = [
  LayoutDashboard,
  ChartColumn,
  Lightbulb,
  Database,
  BookOpen,
  Table2,
  ListChecks,
  Gauge,
  HeartPulse,
  Activity,
  Columns2,
  Grid3X3,
  NotebookText,
];
const format = (v: number) => v.toLocaleString("th-TH");
type Row = (string | number)[];
function Grid({
  head,
  rows,
  sort,
}: {
  head: string[];
  rows: Row[];
  sort?: (i: number) => void;
}) {
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {head.map((h, i) => (
              <TableHead key={h}>
                {sort ? (
                  <Button variant="ghost" onClick={() => sort(i)}>
                    {h} ↕
                  </Button>
                ) : (
                  h
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={i}>
              {r.map((v, j) => (
                <TableCell key={j}>
                  {typeof v === "number" ? format(v) : v}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
export default function Dashboard({
  data,
  logout,
}: {
  data: typeof health;
  logout: () => Promise<void>;
}) {
  const [topic, setTopic] = useState(0);
  const [page, go] = useState(0),
    [filters, setFilters] = useState(data.cases[0].filters),
    [query, search] = useState(""),
    [asc, toggle] = useState(true),
    [col, column] = useState(0),
    [ms, setMs] = useState("");
  const groupIndex = data.cases.findIndex((c) =>
    c.filters.every((v, i) => v === filters[i]),
  );
  const partial = groupIndex < 0;
  const matching = data.cases.filter((c) =>
    c.filters.every(
      (v, i) => v !== "ทั้งหมด" && (filters[i] === "ทั้งหมด" || v === filters[i]),
    ),
  );
  function update(next: string[]) {
    start.current = performance.now();
    setFilters(next);
    search("");
  }
  const start = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (start.current !== null) {
      setMs((performance.now() - start.current).toFixed(2));
      start.current = null;
    }
  }, [filters]);
  const c = data.cases[partial ? 0 : groupIndex];
  const series = data.labels.map((labels, i) =>
    labels.map((name, j) => ({ name, value: c.counts[i][j] })),
  );
  const rows = series[topic]
    .filter((m) => m.name.includes(query.trim().toUpperCase()))
    .sort(
      (a, b) =>
        (asc ? 1 : -1) *
        (col
          ? a.value - b.value
          : data.labels[topic].indexOf(a.name) -
            data.labels[topic].indexOf(b.name)),
    )
    .map((m) => [m.name, m.value]);
  const head = [data.topics[topic], "จำนวนระเบียน"];
  function changeTopic(i: number) {
    setTopic(i);
    search("");
    column(0);
    toggle(true);
  }
  function clear() {
    update(data.cases[0].filters);
    search("");
    toggle(true);
  }
  async function download(excel: boolean) {
    const output = [
      ["ร่างภายใน · อ้างอิงเท่านั้น", c.label, data.stamp],
      head,
      ...rows,
    ];
    if (excel) {
      const write = (await import("write-excel-file/browser")).default;
      await write(
        output.map((r) =>
          r.map((value) =>
            typeof value === "number"
              ? { type: Number, value }
              : { type: String, value },
          ),
        ),
      ).toFile("health-draft.xlsx");
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(
          [
            "\uFEFF" +
              output
                .map((r) =>
                  r
                    .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
                    .join(","),
                )
                .join("\r\n"),
          ],
          { type: "text/csv" },
        ),
      );
      a.download = "health-draft.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  }
  function note(i: number) {
    return (
      <div className="note">
        {(c.assessed === 0 && i === 2
          ? ["ไม่มีระเบียนที่ประเมินได้", "ไม่สามารถตีความผลหลายธง", "เลือกกลุ่มอื่น"]
          : data.notes[i]
        ).map((s, j) => (
          <p key={s}>
            <b>{["พบว่า", "ความหมาย", "ขั้นต่อไป"][j]}</b> {s}
          </p>
        ))}
      </div>
    );
  }
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="#d9e8f8" strokeDasharray="4 4" />
      <YAxis
        axisLine={false}
        tickLine={false}
        domain={[0, "auto"]}
        width={63}
        tickFormatter={format}
      />
      <XAxis
        dy={7}
        axisLine={false}
        tickLine={false}
        dataKey="name"
        interval={0}
      />
      <Tooltip
        contentStyle={{ borderRadius: 14, border: "1px solid #ddd" }}
        formatter={(v) => [format(Number(v)), "จำนวนระเบียน"]}
      />
    </>
  );
  return (
    <div className="shell">
      <aside>
        <strong className="brand">
          <ChartNoAxesCombined /> Vista
        </strong>
        <nav>
          {[0, 12, 8, 9, 10, 11, 1, 2, 5, 3, 4, 6, 7].map((i) => {
            const p = pages[i];
            const Icon = icons[i];
            return (
              <Button
                variant="ghost"
                key={p}
                aria-current={i === page ? "page" : undefined}
                className={i === page ? "active" : ""}
                onClick={() => {
                  search("");
                  window.scrollTo(0, 0);
                  go(i);
                }}
              >
                <Icon size={19} />
                {p}
              </Button>
            );
          })}
        </nav>
        <form action={logout}>
          <Button variant="ghost">
            <LogOut size={18} />
            ออกจากระบบ
          </Button>
        </form>
      </aside>
      <main>
        <header>
          <ThemeSwitch />
          <Badge className="badge">ร่างภายใน · อ้างอิงเท่านั้น</Badge>
          <p>
            <CalendarDays size={16} />
            {data.stamp}
          </p>
        </header>
        {page !== 0 && (
          <Button variant="ghost" onClick={() => go(0)}>
            ← กลับภาพรวม
          </Button>
        )}
        <section>
          <h1>{page === 0 ? "ภาพรวมสุขภาพ" : pages[page]}</h1>
          {[0, 1, 5, 7].includes(page) && (
            <div className="choices filters">
              {["อายุ", "เพศ", "พฤติกรรม"].map((label, i) => (
                <div key={label}>
                  <p className="text-sm">{label}</p>
                  <Select
                    value={filters[i]}
                    onValueChange={(v) =>
                      update(filters.map((x, j) => (i === j ? v : x)))
                    }
                  >
                    <SelectTrigger aria-label={label}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {Array.from(new Set(data.cases.map((c) => c.filters[i])))
                        .sort((a, b) =>
                          a === "ทั้งหมด"
                            ? -1
                            : b === "ทั้งหมด"
                              ? 1
                              : a.localeCompare(b),
                        )
                        .map((v) => (
                          <SelectItem key={v} value={v}>
                            {v === "Male"
                              ? "ชาย"
                              : v === "Female"
                                ? "หญิง"
                                : v === "Unknown"
                                  ? "ไม่ทราบอายุ"
                                  : v}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
              <Button variant="ghost" onClick={clear}>
                <RotateCcw size={16} />
                ล้างตัวกรอง
              </Button>
            </div>
          )}
        </section>
        {partial && [0, 1, 5].includes(page) ? (
          <Card className="panel">
            <h2>กลุ่มย่อยที่ตรงกับตัวกรอง</h2>
            <p>ยังไม่มีผลรวมสำหรับชุดนี้ เลือกกลุ่มย่อยเพื่อดูกราฟและส่งออกข้อมูล</p>
            <div className="matches">
              {matching.map((x) => (
                <Button
                  variant="outline"
                  key={x.label}
                  onClick={() => update(x.filters)}
                >
                  {x.label} · {format(x.records)} ระเบียน
                </Button>
              ))}
            </div>
          </Card>
        ) : (
          <>
            {page === 0 && (
              <p className="mb-4">
                เลือกกลุ่มที่มีผลสรุปแล้ว · นับเป็นระเบียน อาจซ้ำบุคคล · รหัสพฤติกรรมยังไม่ยืนยัน
              </p>
            )}
            {page === 0 && (
              <div className="cards">
                {[Files, ClipboardCheck, ClipboardMinus].map((Icon, i) => (
                  <Card key={i} className="panel">
                    {i === 0 && <Landscape />}
                    <Icon />
                    <p>
                      {
                        [
                          "ระเบียนในกลุ่ม",
                          "ประเมินได้",
                          <>
                            หลายธง <Term name="P75" />
                          </>,
                        ][i]
                      }
                    </p>
                    <strong>
                      {format([c.records, c.assessed, c.multiple][i])}
                    </strong>
                  </Card>
                ))}
              </div>
            )}
            {[1, 5].includes(page) && (
              <section className="topics">
                {data.topics.map((name, i) => (
                  <Button
                    variant="ghost"
                    key={name}
                    aria-pressed={topic === i}
                    onClick={() => changeTopic(i)}
                  >
                    {name}
                  </Button>
                ))}
              </section>
            )}
            {page < 2 && (
              <div className={page === 0 ? "charts" : "charts single"}>
                {(page === 0 ? [0, 1, 2] : [topic]).map((i) => (
                  <Card key={i} className="panel">
                    <h2>{data.topics[i]} · จำนวนระเบียน</h2>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart
                        data={series[i]}
                        barCategoryGap="14%"
                        margin={{ right: 10 }}
                      >
                        {axes}
                        <Bar
                          isAnimationActive={false}
                          dataKey="value"
                          fill={["#2279e8", "#149aca", "#395ecc"][i]}
                          radius={[6, 6, 0, 0]}
                          maxBarSize={i ? 90 : undefined}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                    {note(i)}
                    <Button
                      variant="ghost"
                      className="detail"
                      onClick={() => {
                        changeTopic(i);
                        go(page ? 5 : 1);
                      }}
                    >
                      {page ? "ดูตารางสรุป" : "ดูรายละเอียด"} →
                    </Button>
                  </Card>
                ))}
              </div>
            )}
            {page === 1 && (
              <Card className="panel">
                <Grid
                  head={head}
                  rows={series[topic].map((m) => [m.name, m.value])}
                />
              </Card>
            )}
            {page >= 8 && (
              <Analysis key={page} page={page} data={data} go={go} />
            )}
            {page >= 2 && page < 8 && (
              <Card className="panel">
                {page === 2 && (
                  <p className="mb-5">
                    รายงานทั้งชุด · ไม่เปลี่ยนตามตัวกรอง · รหัสและหน่วยยังไม่ยืนยัน
                  </p>
                )}
                {page === 2 &&
                  data.insights.map((x) => (
                    <div key={x.key}>
                      <h2>
                        {x.finding} · {x.value} {x.unit}
                      </h2>
                      <div className="note">
                        <p>
                          <b>ข้อจำกัด</b>
                          {x.limitation}
                        </p>
                        <p>
                          <b>ขั้นต่อไป</b>
                          {x.recommendation}
                        </p>
                      </div>
                    </div>
                  ))}
                {page === 3 && (
                  <>
                    <h2>ก่อนและหลังทำความสะอาดข้อมูล</h2>
                    <div className="quality">
                      {data.quality.map(([name, v]) => (
                        <div key={name}>
                          <p>{name}</p>
                          <strong>
                            {typeof v === "number" ? format(v) : v}
                          </strong>
                        </div>
                      ))}
                    </div>
                    <p className="my-4">
                      ยอดทั้งชุดจาก report.json และ numbers_for_docs.csv (DRAFT) ·
                      ส่วนสูงและอายุนับเป็นค่า
                    </p>
                    <Grid
                      head={["ปัญหา", "บันทึกการตัดสินใจ", "ก่อน", "หลัง"]}
                      rows={data.prep}
                    />
                  </>
                )}
                {page === 4 && (
                  <Grid head={["ฟิลด์", "ความหมาย"]} rows={data.dictionary} />
                )}
                {page === 5 && (
                  <>
                    <section>
                      <Input
                        placeholder="ค้นหาสถานะหรือรหัส"
                        aria-label="ค้นหากลุ่ม"
                        value={query}
                        onChange={(e) => search(e.target.value)}
                      />
                      <Button
                        variant="ghost"
                        disabled={!rows.length}
                        onClick={() => download(false)}
                      >
                        CSV
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={!rows.length}
                        onClick={() => download(true)}
                      >
                        Excel
                      </Button>
                      <Button variant="ghost" onClick={() => window.print()}>
                        พิมพ์ / PDF
                      </Button>
                    </section>
                    {rows.length ? (
                      <Grid
                        head={head}
                        rows={rows}
                        sort={(i) => {
                          toggle(i === col ? !asc : true);
                          column(i);
                        }}
                      />
                    ) : (
                      <p>
                        ไม่มีข้อมูล{" "}
                        <Button variant="ghost" onClick={clear}>
                          ล้างตัวกรอง
                        </Button>
                      </p>
                    )}
                  </>
                )}
                {page === 6 &&
                  [
                    ["3.5.3", 0],
                    ["3.5.3", 8],
                    ["3.5.3", 10],
                    ["3.5.3", 11],
                    ["3.5.4", 5],
                    ["3.5.5", -1],
                    ["3.5.6", 7],
                  ].map(([n, i]) => (
                    <div className="criterion" key={String(n) + i}>
                      {n}{" "}
                      {i === -1 ? (
                        "ออกจากระบบเพื่อทดสอบ Login · รันสำรองด้วย start.bat"
                      ) : (
                        <Button variant="ghost" onClick={() => go(+i)}>
                          {pages[+i]} →
                        </Button>
                      )}
                    </div>
                  ))}
                {page === 7 && (
                  <>
                    <h2>{ms ? ms + " ms" : "เปลี่ยนกลุ่มเพื่อจับเวลา"}</h2>
                    <p>
                      วัดจากการเลือกจน React อัปเดต DOM ก่อนวาดหน้าจอ
                      เว็บเลือกข้อมูลสรุปล่วงหน้าจาก JSON ในเบราว์เซอร์
                    </p>
                    <p>Lighthouse · ยังไม่มีผลวัด</p>
                  </>
                )}
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
