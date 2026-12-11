// Mock data layer. Swap these functions for real API / SAP calls later; shapes are the contract.
export type Part = {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  category: string;
  manufacturer: string;
  qty: number;
  minQty: number;
  location: string;
  tags: string[];
  sapNo?: string | undefined;
  unitPriceUsd?: number | undefined;
  criticality?: Criticality;
  image?: string | undefined;
};
export type Criticality = "critical" | "important" | "normal";
export type Indent = {
  id: string;
  no: string;
  requester: string;
  date: string;
  items: number;
  priority: "high" | "medium" | "normal";
  status: "approved" | "pending" | "rejected" | "draft";
};
export type LocalOrder = {
  id: string;
  no: string;
  supplier: string;
  date: string;
  amount: number;
  status: "approved" | "pending" | "delivered" | "rejected";
};
export type Notice = {
  id: string;
  titleEn: string;
  titleAr: string;
  time: string;
  kind: "stock" | "indent" | "sap" | "order";
  read: boolean;
};
export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Storekeeper" | "Engineer" | "Viewer";
  active: boolean;
};

export const parts: Part[] = [
  {
    id: "11",
    code: "SNS-PT100",
    nameEn: "PT100 temperature sensor",
    nameAr: "حساس حرارة PT100",
    category: "Sensors",
    manufacturer: "Endress+Hauser",
    qty: 4,
    minQty: 6,
    location: "F-01-01",
    tags: ["sensor", "temperature", "حساس"],
  },
  {
    id: "12",
    code: "SW-LIM-XCK",
    nameEn: "Limit switch XCK",
    nameAr: "مفتاح نهاية شوط XCK",
    category: "Switches",
    manufacturer: "Schneider",
    qty: 30,
    minQty: 8,
    location: "F-02-01",
    tags: ["switch", "مفتاح"],
  },
  {
    id: "13",
    code: "VLV-SOL-24",
    nameEn: "Solenoid valve 24VDC",
    nameAr: "صمام كهربائي 24 فولت",
    category: "Valves",
    manufacturer: "ASCO",
    qty: 0,
    minQty: 3,
    location: "F-03-02",
    tags: ["valve", "solenoid", "صمام"],
  },
  {
    id: "14",
    code: "MOD-DI-16",
    nameEn: "Digital input module 16ch",
    nameAr: "موديول إدخال رقمي 16 قناة",
    category: "Modules",
    manufacturer: "Siemens",
    qty: 6,
    minQty: 2,
    location: "D-02-05",
    tags: ["module", "plc", "موديول"],
  },
  {
    id: "1",
    code: "MCB-C63-3P",
    nameEn: "MCB 3P 63A C-curve",
    nameAr: "قاطع صغير 3 أقطاب 63 أمبير",
    category: "Breakers",
    manufacturer: "Schneider",
    qty: 42,
    minQty: 10,
    location: "A-01-03",
    tags: ["breaker", "63a", "400v", "motor", "قاطع"],
  },
  {
    id: "2",
    code: "MCCB-250-4P",
    nameEn: "MCCB 4P 250A",
    nameAr: "قاطع مقولب 4 أقطاب 250 أمبير",
    category: "Breakers",
    manufacturer: "ABB",
    qty: 3,
    minQty: 4,
    location: "A-02-01",
    tags: ["breaker", "250a", "feeder", "قاطع"],
  },
  {
    id: "3",
    code: "CT-LC1D32",
    nameEn: "Contactor 32A 230V coil",
    nameAr: "كونتاكتور 32 أمبير ملف 230 فولت",
    category: "Contactors",
    manufacturer: "Schneider",
    qty: 18,
    minQty: 6,
    location: "B-01-02",
    tags: ["contactor", "motor", "32a", "كونتاكتور"],
  },
  {
    id: "4",
    code: "OLR-LRD22",
    nameEn: "Thermal overload relay 16–24A",
    nameAr: "ريليه حماية حرارية 16–24 أمبير",
    category: "Relays",
    manufacturer: "Schneider",
    qty: 0,
    minQty: 5,
    location: "B-02-04",
    tags: ["relay", "overload", "motor", "ريليه"],
  },
  {
    id: "5",
    code: "CBL-4X16-CU",
    nameEn: "Cable 4×16mm² Cu XLPE (m)",
    nameAr: "كابل نحاس 4×16 مم² (متر)",
    category: "Cables",
    manufacturer: "Ducab",
    qty: 850,
    minQty: 200,
    location: "Yard-C",
    tags: ["cable", "copper", "16mm", "كابل"],
  },
  {
    id: "6",
    code: "VFD-ATV320-7K5",
    nameEn: "VFD 7.5kW 400V",
    nameAr: "مغير سرعة 7.5 كيلوواط 400 فولت",
    category: "Drives",
    manufacturer: "Schneider",
    qty: 2,
    minQty: 2,
    location: "D-01-01",
    tags: ["drive", "vfd", "400v", "motor", "انفرتر"],
  },
  {
    id: "7",
    code: "FUSE-NH00-100",
    nameEn: "NH00 fuse link 100A gG",
    nameAr: "فيوز NH00 100 أمبير",
    category: "Fuses",
    manufacturer: "Siemens",
    qty: 64,
    minQty: 20,
    location: "A-03-02",
    tags: ["fuse", "100a", "فيوز"],
  },
  {
    id: "8",
    code: "PLC-S7-1214C",
    nameEn: "PLC S7-1200 CPU 1214C",
    nameAr: "وحدة تحكم PLC S7-1200",
    category: "Automation",
    manufacturer: "Siemens",
    qty: 1,
    minQty: 2,
    location: "D-02-03",
    tags: ["plc", "automation", "تحكم"],
  },
  {
    id: "9",
    code: "LMP-LED-100W",
    nameEn: "LED flood light 100W IP65",
    nameAr: "كشاف LED 100 واط IP65",
    category: "Lighting",
    manufacturer: "Philips",
    qty: 25,
    minQty: 10,
    location: "E-01-01",
    tags: ["light", "led", "إنارة"],
  },
  {
    id: "10",
    code: "TRM-UK6N",
    nameEn: "Terminal block 6mm²",
    nameAr: "ترمينال 6 مم²",
    category: "Accessories",
    manufacturer: "Phoenix",
    qty: 7,
    minQty: 50,
    location: "B-03-01",
    tags: ["terminal", "ترمينال"],
  },
];

export const indents: Indent[] = [
  {
    id: "1",
    no: "IND-2026-0412",
    requester: "Eng. Khalid",
    date: "2026-12-04",
    items: 5,
    priority: "high",
    status: "pending",
  },
  {
    id: "2",
    no: "IND-2026-0411",
    requester: "Eng. Sara",
    date: "2026-12-03",
    items: 2,
    priority: "normal",
    status: "approved",
  },
  {
    id: "3",
    no: "SP-2026-0098",
    requester: "Maint. Team B",
    date: "2026-12-02",
    items: 8,
    priority: "medium",
    status: "draft",
  },
  {
    id: "4",
    no: "IND-2026-0405",
    requester: "Eng. Omar",
    date: "2026-11-29",
    items: 1,
    priority: "normal",
    status: "rejected",
  },
  {
    id: "5",
    no: "SP-2026-0095",
    requester: "Substation 2",
    date: "2026-11-28",
    items: 12,
    priority: "high",
    status: "approved",
  },
];

export const localOrders: LocalOrder[] = [
  {
    id: "1",
    no: "PR-10045871",
    supplier: "Al-Noor Electric",
    date: "2026-12-04",
    amount: 18450,
    status: "pending",
  },
  {
    id: "2",
    no: "PR-10045860",
    supplier: "Gulf Cables Co.",
    date: "2026-12-01",
    amount: 62300,
    status: "approved",
  },
  {
    id: "3",
    no: "PR-10045822",
    supplier: "Power Tech Trading",
    date: "2026-11-25",
    amount: 7900,
    status: "delivered",
  },
  {
    id: "4",
    no: "PR-10045810",
    supplier: "Al-Noor Electric",
    date: "2026-11-22",
    amount: 3150,
    status: "rejected",
  },
];

export const notifications: Notice[] = [
  {
    id: "1",
    titleEn: "OLR-LRD22 is out of stock",
    titleAr: "نفد مخزون OLR-LRD22",
    time: "10m",
    kind: "stock",
    read: false,
  },
  {
    id: "2",
    titleEn: "IND-2026-0412 awaits your approval",
    titleAr: "الطلب IND-2026-0412 بانتظار موافقتك",
    time: "1h",
    kind: "indent",
    read: false,
  },
  {
    id: "3",
    titleEn: "SAP sync completed: 1,240 materials",
    titleAr: "اكتملت مزامنة SAP: 1,240 مادة",
    time: "3h",
    kind: "sap",
    read: false,
  },
  {
    id: "4",
    titleEn: "PR-10045822 delivered",
    titleAr: "تم تسليم PR-10045822",
    time: "1d",
    kind: "order",
    read: true,
  },
];

export const users: AppUser[] = [
  {
    id: "1",
    name: "Mohammed Alhakeemi",
    email: "m.alhakeemi@example.com",
    role: "Admin",
    active: true,
  },
  { id: "2", name: "Sara Al-Qahtani", email: "sara.q@example.com", role: "Engineer", active: true },
  {
    id: "3",
    name: "Khalid Hassan",
    email: "khalid.h@example.com",
    role: "Storekeeper",
    active: true,
  },
  { id: "4", name: "Omar Saleh", email: "omar.s@example.com", role: "Viewer", active: false },
];

export function stockStatus(p: Part): "out" | "low" | "inStock" {
  if (p.qty === 0) return "out";
  if (p.qty <= p.minQty) return "low";
  return "inStock";
}

/** Keyword-overlap scoring; replace with an AI/semantic search endpoint later. */
export function smartSearch(query: string, list: Part[] = parts) {
  const words = query
    .toLowerCase()
    .split(/[\s,]+/)
    .filter((w) => w.length > 1);
  if (!words.length) return [];
  return list
    .map((p) => {
      const hay = [p.code, p.nameEn, p.nameAr, p.category, p.manufacturer, ...p.tags]
        .join(" ")
        .toLowerCase();
      const hits = words.filter((w) => hay.includes(w)).length;
      return { part: p, score: Math.round((hits / words.length) * 100) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

const prices: Record<string, number> = {
  Breakers: 85,
  Contactors: 60,
  Relays: 45,
  Cables: 9,
  Drives: 1450,
  Fuses: 12,
  Automation: 980,
  Lighting: 70,
  Accessories: 3,
  Sensors: 120,
  Switches: 40,
  Valves: 210,
  Modules: 520,
};
export const sapNumber = (p: Part) =>
  p.sapNo ??
  `10${(4000000 + Number.parseInt(p.id.replace(/\D/g, "").slice(0, 6) || "0", 10)).toString()}`;
export const unitPrice = (p: Part) => p.unitPriceUsd ?? prices[p.category] ?? 25;
export const inventoryValueUsd = (list: Part[]) =>
  list.reduce((sum, p) => sum + p.qty * unitPrice(p), 0);

export const monthlyMovements = [
  { month: 7, issued: 420, received: 510 },
  { month: 8, issued: 380, received: 340 },
  { month: 9, issued: 465, received: 520 },
  { month: 10, issued: 510, received: 480 },
  { month: 11, issued: 445, received: 600 },
  { month: 12, issued: 300, received: 260 },
];
export type Movement = {
  id: string;
  type: "issue" | "receipt";
  code: string;
  qty: number;
  at: string;
  ref: string;
};
export const movements: Movement[] = [
  {
    id: "m1",
    type: "issue",
    code: "MCB-C63-3P",
    qty: 6,
    at: "2026-12-06T07:20:00",
    ref: "IND-2026-0412",
  },
  {
    id: "m2",
    type: "receipt",
    code: "CBL-4X16-CU",
    qty: 200,
    at: "2026-12-05T15:05:00",
    ref: "PR-10045860",
  },
  {
    id: "m3",
    type: "issue",
    code: "SNS-PT100",
    qty: 2,
    at: "2026-12-05T11:40:00",
    ref: "SP-2026-0098",
  },
  {
    id: "m4",
    type: "receipt",
    code: "SW-LIM-XCK",
    qty: 20,
    at: "2026-12-04T13:15:00",
    ref: "PR-10045822",
  },
  {
    id: "m5",
    type: "issue",
    code: "FUSE-NH00-100",
    qty: 12,
    at: "2026-12-04T09:00:00",
    ref: "IND-2026-0411",
  },
];

export const criticalityOf = (p: Part): Criticality =>
  p.criticality ?? (p.qty <= p.minQty ? "important" : "normal");
