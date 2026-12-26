/**
 * Google Sheets lead receiver for PEXSEN. In Apps Script, set Script Properties:
 * SPREADSHEET_ID = the ID from your Google Sheet URL
 * SHEET_NAME = Leads (or your preferred tab name)
 * WEBHOOK_TOKEN = a long random secret matching backend .env
 */
function doPost(e) {
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const properties = PropertiesService.getScriptProperties();
    if (!payload.token || payload.token !== properties.getProperty("WEBHOOK_TOKEN")) {
      return json({ success: false, message: "Unauthorized" });
    }
    const spreadsheetId = properties.getProperty("SPREADSHEET_ID");
    const sheetName = properties.getProperty("SHEET_NAME") || "Leads";
    if (!spreadsheetId) throw new Error("SPREADSHEET_ID is not configured");
    const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName(sheetName)
      || SpreadsheetApp.openById(spreadsheetId).insertSheet(sheetName);
    if (sheet.getLastRow() === 0) sheet.appendRow(["Submitted (UTC)", "Request type", "Name", "Email", "Company", "Details"]);
    sheet.appendRow([payload.createdAt || new Date().toISOString(), payload.type || "", payload.name || "", payload.email || "", payload.company || "", payload.details || ""]);
    return json({ success: true });
  } catch (error) {
    return json({ success: false, message: String(error.message || error) });
  }
}

function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
