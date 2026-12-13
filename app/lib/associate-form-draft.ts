import type { AssociateFormValues } from "./associate-form-validation";

const restorableFields = [
  "fullName",
  "mobile",
  "email",
  "rank",
  "gender",
  "maritalStatus",
  "profession",
  "parentName",
  "city",
  "district",
  "state",
  "pinCode",
  "project",
  "plotNumber",
] as const satisfies readonly (keyof AssociateFormValues)[];

export type AssociateFormDraft = {
  values: Partial<AssociateFormValues>;
  declaration: boolean;
};

function scopeHash(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return (hash >>> 0).toString(16);
}

export function associateFormDraftKey(joiningLinkToken?: string, sponsorId?: string | null) {
  const scope = joiningLinkToken ? `workflow-1:${joiningLinkToken}` : `workflow-2:${sponsorId ?? "unknown-sponsor"}`;
  return `signature-crm:add-associate-draft:${scopeHash(scope)}`;
}

export function readAssociateFormDraft(storage: Storage, key: string): AssociateFormDraft | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    const rawValues = typeof record.values === "object" && record.values !== null
      ? record.values as Record<string, unknown>
      : {};
    const values: Partial<AssociateFormValues> = {};
    for (const field of restorableFields) {
      if (typeof rawValues[field] === "string") values[field] = rawValues[field] as string;
    }
    return { values, declaration: record.declaration === true };
  } catch {
    return null;
  }
}

export function saveAssociateFormDraft(storage: Storage, key: string, values: AssociateFormValues, declaration: boolean) {
  const safeValues: Partial<AssociateFormValues> = {};
  for (const field of restorableFields) safeValues[field] = values[field];
  try {
    storage.setItem(key, JSON.stringify({ values: safeValues, declaration }));
  } catch {
    // Draft restoration is best-effort and must never block form entry.
  }
}

export function clearAssociateFormDraft(storage: Storage, key: string) {
  try {
    storage.removeItem(key);
  } catch {
    // Storage can be unavailable in private browsing or restricted contexts.
  }
}
