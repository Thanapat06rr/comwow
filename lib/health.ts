import { readFileSync } from "node:fs";
import path from "node:path";
import source from "../dashboard_data/data.json";
import report from "../dashboard_data/report.json";
import references from "../dashboard_data/filter_reference_cases.json";

type Counts = Pick<
  (typeof source.groups)[number],
  | "records"
  | "risk_assessed"
  | "incomplete"
  | "out_of_scope"
  | "no_flag"
  | "single_flag"
  | "multiple_p75"
  | "multiple_p90"
  | "smoking"
  | "drinking"
  | "both"
>;
type Filters = { age_group?: string; sex?: string; behavior_profile?: string };
function group(f: Filters, c: Counts) {
  const label =
    [
      f.age_group === "Unknown" ? "ไม่ทราบอายุ" : f.age_group,
      f.sex === "Female" ? "หญิง" : f.sex === "Male" ? "ชาย" : null,
      f.behavior_profile,
    ]
      .filter(Boolean)
      .join(" · ") || "ทุกกลุ่ม";
  return {
    label,
    filters: [
      f.age_group ?? "ทั้งหมด",
      f.sex ?? "ทั้งหมด",
      f.behavior_profile ?? "ทั้งหมด",
    ],
    records: c.records,
    assessed: c.risk_assessed,
    multiple: c.multiple_p75,
    counts: [
      [c.no_flag, c.single_flag, c.multiple_p75, c.incomplete, c.out_of_scope],
      [c.smoking, c.drinking, c.both],
      [c.multiple_p75, c.multiple_p90],
    ],
  };
}
const cases = references.map((x) => group(x.filters, x.expected));
for (const row of source.groups) {
  const entry = group(row, row);
  const ref = cases.find((c) => c.label === entry.label);
  if (!ref) cases.push(entry);
  else if (JSON.stringify(ref) !== JSON.stringify(entry))
    throw Error("ข้อมูลกลุ่มไม่ตรงกัน " + entry.label);
}
if (
  source.version !== report.version ||
  source.records !== report.clean_records ||
  cases[0].records !== source.records
)
  throw Error("ตรวจสอบรุ่นและจำนวนระเบียน");
const draft = Object.fromEntries(
  readFileSync(path.join(process.cwd(), "numbers_for_docs.csv"), "utf8")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [key, value] = line.split(",");
      return [key, Number(value)];
    }),
);
if (
  draft.draft_raw_records !== report.raw_records ||
  draft.draft_clean_records !== report.clean_records
)
  throw Error("ยอดก่อนและหลังทำความสะอาดไม่ตรงกับรายงาน");
export const health = {
  quality: [
    ["ระเบียนต้นฉบับ", report.raw_records],
    ["หลังทำความสะอาด", report.clean_records],
    ["ลบระเบียนซ้ำ", draft.draft_removed_duplicates],
    ["แก้ไขค่าส่วนสูง", draft.draft_height_repaired],
    ["พักค่าอายุ", draft.draft_age_quarantined],
    ["คงระเบียนไว้", draft.draft_record_retention_pct.toFixed(2) + "%"],
  ],
  indicators: source.health_indicators,
  means: references.map((ref, i) => ({
    label: cases[i].label,
    values: source.health_indicators.map((key) => {
      const values: Record<string, number> = ref.expected;
      return { key, mean: values[key + "_mean"], n: values[key + "_n"] };
    }),
  })),
  correlations: report.correlations,
  behaviors: report.risk_groups.filter(
    (row) => row.dimension === "behavior" && row.eligible,
  ),
  bins: source.histograms,
  edges: source.histogram_edges,
  cases,
  stamp:
    "สร้างรายงาน " +
    report.generated_at.slice(0, 16).replace("T", " ") +
    " UTC · " +
    report.version,
  topics: ["สถานะการประเมิน", "รหัสพฤติกรรม", "หลายธงตามเกณฑ์"],
  labels: [
    ["ไม่มีธง", "ธงเดียว", "หลายธง", "ไม่ครบ", "นอกเกณฑ์"],
    ["SMK 3", "DRK Y", "ร่วมกัน"],
    ["P75", "P90"],
  ],
  notes: [
    [
      "แยกสถานะตามเกณฑ์ P75",
      "ธงเป็นตัวบ่งชี้ทางสถิติ ไม่ใช่ผลวินิจฉัย",
      "ตรวจกลุ่มข้อมูลไม่ครบและนอกเกณฑ์ก่อนเปรียบเทียบ",
    ],
    [
      "แสดงรหัสแยกและรหัสที่พบร่วมกัน",
      "กลุ่มซ้อนกันได้ จึงไม่ควรรวมยอด",
      "ยืนยันความหมายรหัสกับเจ้าของข้อมูล",
    ],
    [
      "แสดงจำนวนที่มีหลายธงตามแต่ละเกณฑ์",
      "เกณฑ์ที่ต่างกันอาจให้จำนวนต่างกัน",
      "ตรวจจำนวนระเบียนที่ประเมินได้ก่อนตีความ",
    ],
  ],
  insights: report.insights,
  prep: [
    ["ระเบียนซ้ำ", "ลบแถวซ้ำตรงกันทั้งหมด", report.raw_records, report.clean_records],
    ["ส่วนสูงไม่เป็นบวก", "กำหนดเป็นค่าว่าง", "≤ 0", "ค่าว่าง"],
    ["อายุเป็นศูนย์", "พักค่าไว้รอตรวจสอบ", "0", "ค่าว่าง"],
  ],
  dictionary: [
    ["records", "จำนวนระเบียน อาจซ้ำบุคคล"],
    ["age_group", "กลุ่มอายุ"],
    ["sex", "เพศที่บันทึก"],
    ["behavior_profile", "กลุ่มรหัส SMK และ DRK"],
    ["smoking", "SMK รหัส 3"],
    ["drinking", "DRK รหัส Y"],
    ["both", "พบทั้งสองรหัส"],
    ["risk_assessed", "ระเบียนที่ประเมินได้"],
    ["multiple_p75", "หลายธงตามเกณฑ์ P75"],
    ["multiple_p90", "หลายธงตามเกณฑ์ P90"],
    ["incomplete", "ข้อมูลไม่ครบ"],
    ["out_of_scope", "นอกขอบเขตประเมิน"],
  ],
};
