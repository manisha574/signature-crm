export function validateIdempotencyKey(value: string) {
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(value)) throw new Error("Invalid idempotency key.");
  return value;
}
