const SHEETS_WEBHOOK_URL = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

/** Forward a lead to a Google Apps Script web app. */
export async function appendLeadToSheet(lead) {
  if (!SHEETS_WEBHOOK_URL) return { configured: false };
  const response = await fetch(SHEETS_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: process.env.GOOGLE_SHEETS_WEBHOOK_TOKEN || "", ...lead }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Google Sheets webhook returned ${response.status}`);
  const result = await response.json().catch(() => ({}));
  if (result.success === false) throw new Error("Google Sheets rejected the lead");
  return { configured: true };
}
