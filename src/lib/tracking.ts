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

/** Normalizes SAP numbers for exact matching without whitespace or letter-case differences. */
export function normalizeSapNumber(value: string | undefined) {
  return value?.replace(/\s+/g, "").toLocaleUpperCase() ?? "";
}

/** Matches only two present, equal SAP numbers; partial or empty values never link records. */
export function sameSapNumber(left: string | undefined, right: string | undefined) {
  const normalizedLeft = normalizeSapNumber(left);
  return normalizedLeft !== "" && normalizedLeft === normalizeSapNumber(right);
}

/** Returns external procurement requests whose SAP number matches this catalog part. */
export function indentsForPart(rows: Indent[], partSapNo: string) {
  return rows.filter((row) => sameSapNumber(row.sapNo, partSapNo));
}

/** Returns local purchase requests whose SAP number matches this catalog part. */
export function ordersForPart(rows: LocalOrder[], partSapNo: string) {
  return rows.filter((row) => sameSapNumber(row.sapNo, partSapNo));
}

/** Builds a record from form values, keeping only fields the user actually filled in. */
export function compact<T extends Record<string, string>>(values: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(values)
      .map(([k, v]) => [k, v.trim()])
      .filter(([, v]) => v),
  ) as Partial<T>;
}
