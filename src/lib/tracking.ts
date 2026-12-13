import type { Indent, LocalOrder, SpStatus } from "./mock-data";

const matches = (values: (string | undefined)[], query: string) => {
  const q = query.trim().toLocaleLowerCase();
  return !q || values.some((v) => v?.toLocaleLowerCase().includes(q));
};

/** Filters SP/Indent rows by free text (SP, Indent, PR, SAP no., description) and status. */
export function filterIndents(rows: Indent[], query: string, status?: SpStatus) {
  return rows.filter(
    (r) =>
      (!status || r.status === status) &&
      matches([r.spNo, r.indentNo, r.prNo, r.sapNo, r.description], query),
  );
}

/** Filters local orders by free text (PR, SAP no., description). */
export function filterOrders(rows: LocalOrder[], query: string) {
  return rows.filter((r) => matches([r.prNo, r.sapNo, r.description], query));
}

/** Returns only external procurement requests explicitly linked to this catalog part. */
export function indentsForPart(rows: Indent[], partId: string) {
  return rows.filter((row) => row.partId === partId);
}

/** Returns only local purchase requests explicitly linked to this catalog part. */
export function ordersForPart(rows: LocalOrder[], partId: string) {
  return rows.filter((row) => row.partId === partId);
}

/** Builds a record from form values, keeping only fields the user actually filled in. */
export function compact<T extends Record<string, string>>(values: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(values)
      .map(([k, v]) => [k, v.trim()])
      .filter(([, v]) => v),
  ) as Partial<T>;
}
