// `npm run dev` without order addresses in .env: the CRM refuses a local copy of the site, so a valid checkout form goes
// straight to the success state and nothing is sent. Vite removes this from the published site.
export const LOCAL_DEMO = import.meta.env.DEV && !import.meta.env.VITE_ORDER_API_URL && !import.meta.env.VITE_ORDER_WEBHOOK_URL;

export const QUESTIONNAIRE_PATH = "/questionnaire";

// The order the answer belongs to: { clientOrderId, phone, answered }. Kept in this tab only, never in the address.
const KEY = "dvision-questionnaire";

export function saveQuestionnaire(order) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // storage is optional
  }
}

export function readQuestionnaire() {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}
