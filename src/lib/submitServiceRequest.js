// Sends a repair request to the Apps Script in crm/service-requests, which writes it to the repair sheet.
// The /exec address is public (it ships in the browser bundle), so it lives here as the default.
// VITE_SERVICE_REQUEST_WEBHOOK_URL overrides it, e.g. to point a preview build at a test copy of the script.
const DEFAULT_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbygPV68VCW8acFFHHnjeCflryQIfGpIcLWZyCnMbCmka4XNuezzzrxOxv_Wz0i_IG-m/exec";
const WEBHOOK_URL = import.meta.env.VITE_SERVICE_REQUEST_WEBHOOK_URL || DEFAULT_WEBHOOK_URL;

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
