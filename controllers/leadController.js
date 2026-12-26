import { appendLeadToSheet } from "../services/googleSheets.js";

export const createChatLead = async (req, res) => {
  const { name, email, company = "", details, type } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      typeof details !== "string" || !details.trim() || details.length > 2000 ||
      !["booking", "order"].includes(type) || typeof company !== "string" || company.length > 120) {
    return res.status(400).json({ success: false, message: "Please provide valid contact details and a short request description." });
  }

  try {
    const lead = {
      name: name.trim(), email: email.trim(), company: company.trim(),
      details: details.trim(), type, createdAt: new Date().toISOString(),
    };
    const sheets = await appendLeadToSheet(lead);
    if (!sheets.configured) return res.status(503).json({ success: false, message: "Lead capture is not configured yet. Please contact PEXSEN directly." });
    return res.status(201).json({ success: true, message: "Request received." });
  } catch (error) {
    console.error("Chat lead delivery failed:", error.message);
    return res.status(502).json({ success: false, message: "We could not save your request right now. Please try again shortly." });
  }
};
