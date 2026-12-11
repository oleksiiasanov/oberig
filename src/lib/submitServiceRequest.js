// Sends a repair request to the Apps Script in crm/service-requests, which writes it to the repair sheet.
const WEBHOOK_URL = import.meta.env.VITE_SERVICE_REQUEST_WEBHOOK_URL || "";

export async function submitServiceRequest(request) {
  if (!WEBHOOK_URL) throw new Error("Service request webhook is not configured");

  // text/plain keeps this a "simple" request, so the browser sends no CORS preflight (Apps Script can't answer one).
  const response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(15000),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) throw new Error(result?.error || "Service request webhook failed");
  return { requestNumber: result.requestNumber ?? "" };
}
