const Invoice = require("../models/Invoice.model");
const { sendError, today, paisa, balancePaisa } = require("../utils/helpers");

// Payments page ko invoices chahiye (payments un ke andar hain)
const getInvoices = async function (req, res) {
  try {
    res.json(await Invoice.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const addPayment = async function (req, res) {
  try {
    const { invoiceId, method, date, notes } = req.body;
    const reference = String(req.body.reference || "").trim();
    const amount = paisa(req.body.amount);

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mili" });
    if (["Draft", "Cancelled"].includes(invoice.state)) {
      return res.status(400).json({ message: "Draft ya cancelled invoice par payment nahi hoti" });
    }
    if (!(amount > 0) || amount > balancePaisa(invoice)) {
      return res.status(400).json({ message: "Amount 0 se zyada aur balance tak ho" });
    }
    if (method !== "Cash" && !reference) {
      return res.status(400).json({ message: "Reference number likhein" });
    }
    if (!date || date > today()) {
      return res.status(400).json({ message: "Payment date ghalat hai" });
    }
    if (reference) {
      const exists = await Invoice.exists({
        payments: { $elemMatch: { method: String(method), reference: reference } },
      });
      if (exists) return res.status(409).json({ message: "Ye payment pehle se record hai" });
    }

    invoice.payments.push({ amount: amount / 100, method, date, reference, notes });
    await invoice.save();
    res.status(201).json(invoice);
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getInvoices, addPayment };
