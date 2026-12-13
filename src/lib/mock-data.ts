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
export type SpStatus = "pending" | "approved" | "ordered" | "inTransit" | "delivered" | "rejected";
export const spStatuses: SpStatus[] = ["pending", "approved", "ordered", "inTransit", "delivered", "rejected"];
/** External procurement (SP / Indent). Every field except id is optional by design. */
export type Indent = {
  id: string;
  partId?: string;
  spNo?: string;
  indentNo?: string;
  prNo?: string;
  sapNo?: string;
  description?: string;
  eta?: string;
  status?: SpStatus | undefined;
};
/** Local purchase request. Every field except id is optional by design. */
export type LocalOrder = {
  id: string;
  partId?: string;
  prNo?: string;
  sapNo?: string;
  description?: string;
  deliveryDate?: string;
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
  { id: "1", partId: "13", spNo: "SP-2026-0098", indentNo: "IND-2026-0412", prNo: "PR-10045871", sapNo: "104000013", description: "Solenoid valve 24VDC", eta: "2027-01-15", status: "inTransit" },
  { id: "2", partId: "4", spNo: "SP-2026-0095", indentNo: "IND-2026-0411", prNo: "PR-10045860", sapNo: "104000004", description: "Thermal overload relay LRD22", eta: "2027-02-01", status: "ordered" },
  { id: "3", partId: "10", spNo: "SP-2026-0091", indentNo: "IND-2026-0405", sapNo: "104000010", description: "Terminal block 6mm²", status: "pending" },
  { id: "4", partId: "1", spNo: "SP-2026-0087", indentNo: "IND-2026-0398", prNo: "PR-10045790", sapNo: "104000001", description: "MCB 3P 63A C-curve", eta: "2026-12-02", status: "delivered" },
  { id: "5", spNo: "SP-2026-0084", prNo: "PR-10045781", description: "VFD 15kW 400V", eta: "2027-03-10", status: "approved" },
];

export const localOrders: LocalOrder[] = [
  { id: "1", partId: "5", prNo: "PR-10045871", sapNo: "104000005", description: "Cable 4×16mm² Cu", deliveryDate: "2026-12-04" },
  { id: "2", partId: "11", prNo: "PR-10045860", sapNo: "104000007", description: "PT100 temperature sensor", deliveryDate: "2026-12-01" },
  { id: "3", partId: "12", prNo: "PR-10045822", sapNo: "104000009", description: "Limit switch XCK" },
  { id: "4", prNo: "PR-10045810", description: "Contactor 40A 230VAC coil", deliveryDate: "2026-11-22" },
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
export type MovementType = "issue" | "receipt" | "stockIn" | "stockOut";
export const movementTypes: MovementType[] = ["issue", "receipt", "stockIn", "stockOut"];
export type Movement = {
  id: string;
  type: MovementType;
  read?: boolean;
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
    read: true,
  },
  {
    id: "m6",
    type: "stockIn",
    code: "TB-6MM",
    qty: 30,
    at: "2026-12-03T10:30:00",
    ref: "ADJ-2026-014",
    read: true,
  },
  {
    id: "m7",
    type: "stockOut",
    code: "MCB-C63-3P",
    qty: 1,
    at: "2026-12-02T16:45:00",
    ref: "ADJ-2026-013",
    read: true,
  },
];

export const criticalityOf = (p: Part): Criticality =>
  p.criticality ?? (p.qty <= p.minQty ? "important" : "normal");
