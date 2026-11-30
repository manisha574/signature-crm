export function jsonSuccess<T>(data: T, status = 200) {
  return Response.json(
    { success: true, data, error: null, meta: {} },
    { status },
  );
}
export function jsonError(code: string, message: string, status: number) {
  return Response.json(
    { success: false, data: null, error: { code, message }, meta: {} },
    { status },
  );
}
