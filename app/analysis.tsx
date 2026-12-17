"use client";
import { Term } from "./tools";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { health } from "@/lib/health";
type Data = typeof health;
const num = (v: number | null | undefined) =>
  v == null ? "—" : v.toLocaleString("th-TH", { maximumFractionDigits: 4 });
function Choice({
  label,
  value,
  options,
  set,
}: {
  label: string;
  value: string;
  options: string[];
  set: (x: string) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-sm">{label}</p>
      <Select value={value} onValueChange={set}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          {options.map((o) => (
            <SelectItem value={o} key={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
function Matrix({
  headers,
  rows,
}: {
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {headers.map((h) => (
            <TableHead key={h}>{h}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, i) => (
          <TableRow key={i}>
            {row.map((v, j) => (
              <TableCell key={j}>{v}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
function Distribution({ data }: { data: Data }) {
  const [age, A] = useState("40-49"),
    [sex, S] = useState("Male"),
    [profile, P] = useState("SMK1_DRKN"),
    [metric, M] = useState("BMI");
  const options = (k: "age_group" | "sex" | "behavior_profile") =>
    Array.from(new Set(data.bins.map((x) => x[k])));
  const edges = data.edges[metric as keyof Data["edges"]];
  const bins = data.bins.filter(
    (b) =>
      b.indicator === metric &&
      b.age_group === age &&
      b.sex === sex &&
      b.behavior_profile === profile,
  );
  const bars = edges.slice(0, -1).map((lo, i) => {
    const hi = edges[i + 1];
    return {
      name: lo == null ? "<" + hi : hi == null ? "≥" + lo : lo + "–<" + hi,
      records: bins.find((b) => b.bin === i)?.records ?? 0,
    };
  });
  return (
    <Card className="panel">
      <h2>การกระจายตามช่วงค่า</h2>
      <div className="choices">
        <Choice
          label="ตัวชี้วัด"
          value={metric}
          set={M}
          options={Object.keys(data.edges)}
        />
        <Choice
          label="อายุ"
          value={age}
          set={A}
          options={options("age_group")}
        />
        <Choice label="เพศ" value={sex} set={S} options={options("sex")} />
        <Choice
          label="พฤติกรรม"
          value={profile}
          set={P}
          options={options("behavior_profile")}
        />
      </div>
      {bins.length ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={bars} barCategoryGap="4%">
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              interval={0}
              angle={-55}
              height={82}
              textAnchor="end"
            />
            <YAxis width={56} allowDecimals={false} />
            <Tooltip />
            <Bar
              name="ระเบียน"
              dataKey="records"
              fill="#2375dc"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p>ไม่มีข้อมูลกลุ่มนี้ กรุณาเลือกกลุ่มอื่น</p>
      )}
      <p>
        แท่งแสดงจำนวนระเบียนในแต่ละช่วง ช่วงมีความกว้างต่างกัน รวมขอบล่างและไม่รวมขอบบน
      </p>
    </Card>
  );
}
function Heatmap({ data }: { data: Data }) {
  const [scope, setScope] = useState("อายุ 20 ปีขึ้นไป"),
    [method, setMethod] = useState("Spearman");
  const list = data.correlations.filter(
    (x) => x.scope === (scope === "ทุกระเบียน" ? "all_records" : "age_20_plus"),
  );
  const keys = ["smoking_flag", "drinking_flag", "both_flag"];
  return (
    <Card className="panel">
      <h2>ความสัมพันธ์ระหว่างตัวชี้วัดกับรหัสพฤติกรรม</h2>
      <div className="choices">
        <Choice
          label="ขอบเขต"
          value={scope}
          set={setScope}
          options={["อายุ 20 ปีขึ้นไป", "ทุกระเบียน"]}
        />
        <Choice
          label="วิธีวัด"
          value={method}
          set={setMethod}
          options={["Spearman", "Pearson"]}
        />
      </div>
      <p>
        สีน้ำเงินแสดงค่าบวก สีส้มแสดงค่าลบ สีเข้มขึ้นตามขนาดสัมประสิทธิ์ · n คือจำนวนระเบียนที่ใช้
      </p>
      <Matrix
        headers={["ตัวชี้วัด", "SMK 3", "DRK Y", "ทั้งสองรหัส"]}
        rows={data.indicators.map((key) => [
          <Term name={key} />,
          ...keys.map((k) => {
            const x = list.find(
              (r) => r.behavior === k && r.health_indicator === key,
            );
            const v = method === "Spearman" ? x?.spearman : x?.pearson;
            if (v == null) return "—";
            return (
              <div
                className="heat"
                style={{
                  backgroundColor:
                    v === 0
                      ? "transparent"
                      : v > 0
                        ? "rgba(30,116,246," + v + ")"
                        : "rgba(255,140,42," + Math.abs(v) + ")",
                }}
              >
                {num(v)}
                <small>n = {num(x.valid_n)}</small>
              </div>
            );
          }),
        ])}
      />
      <p>ความสัมพันธ์ไม่ยืนยันเหตุและผล ควรตรวจจำนวนระเบียนและเปรียบเทียบทั้งสองวิธีก่อนสรุป</p>
    </Card>
  );
}
function Compare({ data }: { data: Data }) {
  const [a, A] = useState("SMK1_DRKN"),
    [b, B] = useState("SMK3_DRKY");
  const groups = data.behaviors.map((x) => x.behavior_profile);
  const pair = [a, b].map((k) =>
    data.behaviors.find((x) => x.behavior_profile === k)!,
  );
  const rows = [
    { name: "P75", a: pair[0].rate_p75_pct, b: pair[1].rate_p75_pct },
    { name: "P90", a: pair[0].rate_p90_pct, b: pair[1].rate_p90_pct },
  ];
  return (
    <Card className="panel">
      <h2>สัดส่วนหลายธงในระเบียนที่ประเมินได้ (%)</h2>
      <div className="choices">
        <Choice
          label="กลุ่ม A"
          value={a}
          set={A}
          options={groups.filter((k) => k !== b)}
        />
        <Choice
          label="กลุ่ม B"
          value={b}
          set={B}
          options={groups.filter((k) => k !== a)}
        />
        <Button
          variant="outline"
          onClick={() => {
            A(b);
            B(a);
          }}
        >
          สลับกลุ่ม
        </Button>
      </div>
      <ResponsiveContainer width="100%" height={265}>
        <BarChart data={rows}>
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} unit="%" />
          <Tooltip />
          <Legend />
          <Bar
            isAnimationActive={false}
            name={a}
            dataKey="a"
            fill="#155ccb"
            maxBarSize={60}
          />
          <Bar
            isAnimationActive={false}
            name={b}
            dataKey="b"
            fill="#49b9ed"
            maxBarSize={60}
          />
        </BarChart>
      </ResponsiveContainer>
      <Matrix
        headers={["รายการ", a, b]}
        rows={[
          ["ระเบียนทั้งหมด", ...pair.map((x) => num(x.records))],
          ["ประเมินได้", ...pair.map((x) => num(x.valid_n))],
          ["ข้อมูลไม่ครบ", ...pair.map((x) => num(x.incomplete_n))],
          ...rows.map((r) => [r.name + " (%)", num(r.a), num(r.b)]),
        ]}
      />
      <p>
        <Term name="P75" /> และ <Term name="P90" /> · จำนวนระเบียนของแต่ละกลุ่มต่างกัน
        ควรดูฐานที่ประเมินได้พร้อมสัดส่วนทุกครั้ง ธงเป็นเกณฑ์ทางสถิติเท่านั้น
      </p>
    </Card>
  );
}
function CompareMeans({ data }: { data: Data }) {
  const [a, A] = useState(data.means[1].label),
    [b, B] = useState(data.means[3].label);
  const options = data.means.map((x) => x.label);
  const pair = [a, b].map((label) =>
    data.means.find((x) => x.label === label)!,
  );
  return (
    <Card className="panel">
      <h2>เปรียบเทียบค่าเฉลี่ยสุขภาพ</h2>
      <p>
        เลือกจากกลุ่มที่มีค่าเฉลี่ยอ้างอิง กลุ่มอาจซ้อนกันได้ · n คือจำนวนระเบียนที่มีค่าในแต่ละตัวชี้วัด
      </p>
      <div className="choices">
        <Choice
          label="ค่าเฉลี่ยกลุ่ม A"
          value={a}
          options={options.filter((x) => x !== b)}
          set={A}
        />
        <Choice
          label="ค่าเฉลี่ยกลุ่ม B"
          value={b}
          options={options.filter((x) => x !== a)}
          set={B}
        />
      </div>
      <Matrix
        headers={["ตัวชี้วัด", "A", "n (A)", "B", "n (B)"]}
        rows={data.indicators.map((key) => [
          <Term name={key} />,
          ...pair.flatMap((x) => {
            const v = x.values.find((r) => r.key === key);
            return [num(v?.mean), num(v?.n)];
          }),
        ])}
      />
    </Card>
  );
}
export default function Analysis({
  data,
  page,
  go,
}: {
  data: Data;
  page: number;
  go: (i: number) => void;
}) {
  const [label, set] = useState(data.means[0].label);
  const current = data.means.find((x) => x.label === label)!;
  const top = data.insights.find((x) => x.key === "I05");
  return (
    <div className="analysis">
      <p>ผลสรุปจากรายงาน · ตัวเลือกในหน้านี้แยกจากภาพรวม · รหัสและหน่วยยังไม่ยืนยัน</p>
      {page === 8 && (
        <>
          <Distribution data={data} />
          <Card className="panel">
            <h2>ค่าเฉลี่ยตัวชี้วัดสุขภาพ</h2>
            <Choice
              label="กลุ่มที่มีค่าเฉลี่ยอ้างอิง"
              value={label}
              set={set}
              options={data.means.map((x) => x.label)}
            />
            <Matrix
              headers={["ตัวชี้วัด", "ค่าเฉลี่ย", "ระเบียนที่ใช้"]}
              rows={current.values.map((x) => [
                <Term name={x.key} />,
                num(x.mean),
                num(x.n),
              ])}
            />
          </Card>
        </>
      )}
      {page === 9 && (
        <Card className="panel">
          <h2>
            สัดส่วนหลายธง <Term name="P75" /> แยกตามรหัสพฤติกรรม
          </h2>
          {[...data.behaviors]
            .sort((a, b) => b.rate_p75_pct - a.rate_p75_pct)
            .map((x) => (
              <div className="rank" key={x.behavior_profile}>
                <b>{x.behavior_profile}</b>
                <div>
                  <div style={{ width: x.rate_p75_pct + "%" }} />
                </div>
                <span>{num(x.rate_p75_pct)}%</span>
              </div>
            ))}
          <p>สเกล 0–100% · ฐานคือระเบียนที่ประเมินได้ในแต่ละกลุ่ม</p>
          {top && (
            <div className="note">
              {top.finding} · {top.limitation} · {top.recommendation}
            </div>
          )}
          <Button onClick={() => go(10)}>เปรียบเทียบสองกลุ่ม →</Button>
        </Card>
      )}
      {page === 10 && (
        <>
          <Compare data={data} />
          <CompareMeans data={data} />
        </>
      )}
      {page === 11 && <Heatmap data={data} />}
      {page === 12 && (
        <>
          <Card className="panel">
            <h2>ภาพรวมทั้งชุด · {num(data.cases[0].records)} ระเบียน</h2>
            <p>
              ประเมินได้ {num(data.cases[0].assessed)} ระเบียน พบหลายธงตามเกณฑ์ P75
              จำนวน {num(data.cases[0].multiple)} ระเบียน ข้อมูลอาจมีหลายระเบียนต่อคน
            </p>
          </Card>
          {data.insights
            .filter((x) => ["I01", "I05", "I02"].includes(x.key))
            .map((x) => (
              <Card key={x.key} className="panel">
                <h2>
                  {x.finding} · {num(x.value)} {x.unit}
                </h2>
                <p>
                  {x.limitation} · {x.recommendation}
                </p>
              </Card>
            ))}
          <Button onClick={() => go(2)}>อ่านข้อค้นพบทั้งหมด →</Button>
        </>
      )}
    </div>
  );
}
