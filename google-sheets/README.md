# Google Sheets lead capture

1. Create a Google Sheet and copy its spreadsheet ID from the URL.
2. Open **Extensions → Apps Script**, paste in `Code.gs`, and save.
3. In Apps Script **Project Settings → Script properties**, add `SPREADSHEET_ID`, `SHEET_NAME` (for example `Leads`), and `WEBHOOK_TOKEN` (use a long random value).
4. Deploy **Deploy → New deployment → Web app**. Execute as yourself. Set access to **Anyone** so the backend can call it; the script checks the shared token before writing. Copy the web app URL.
5. Add these values to `backend/.env` (never to the frontend env):

```env
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
GOOGLE_SHEETS_WEBHOOK_TOKEN=the-same-long-random-value
```

6. Restart the backend. Chatbot consultation and project requests are appended to the configured tab. If the webhook is unset or fails, the chatbot reports that the request could not be saved; it does not claim success.

The sheet receives submission time (UTC), request type, name, email, company, and project details. Google Apps Script may need redeployment after code changes.
