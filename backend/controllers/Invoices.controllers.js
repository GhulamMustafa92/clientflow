const Invoice = require("../models/Invoice.model");
const { pick, sendError, nextNumber } = require("../utils/helpers");

const FIELDS = [
  "customerId", "customer", "dealId", "deal", "date", "dueDate", "terms",
  "items", "discount", "tax", "notes", "conditions", "state",
];

const isDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const getInvoices = async function (req, res) {
  try {
    res.json(await Invoice.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createInvoice = async function (req, res) {
  try {
    const data = pick(req.body, FIELDS);
    if (!isDate(data.date) || !isDate(data.dueDate)) {
      return res.status(400).json({ message: "Invoice dates ka format YYYY-MM-DD hona chahiye" });
    }
    if (data.dueDate < data.date) {
      return res.status(400).json({ message: "Due date issue date se pehle nahi ho sakti" });
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
      return res.status(400).json({ message: "Invoice mein kam az kam aik item zaroori hai" });
    }

    data.number = await nextNumber(Invoice, "INV");
    data.payments = [];
    res.status(201).json(await Invoice.create(data));
  } catch (error) {
    sendError(res, error);
  }
};

const updateInvoice = async function (req, res) {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mili" });
    if (invoice.payments.length) {
      return res.status(400).json({ message: "Payment record hone ke baad invoice edit nahi ho sakti" });
    }

    const updates = pick(req.body, FIELDS);
    const date = updates.date ?? invoice.date;
    const dueDate = updates.dueDate ?? invoice.dueDate;
    if (!isDate(date) || !isDate(dueDate)) {
      return res.status(400).json({ message: "Invoice dates ka format YYYY-MM-DD hona chahiye" });
    }
    if (dueDate < date) {
      return res.status(400).json({ message: "Due date issue date se pehle nahi ho sakti" });
    }
    if (updates.items && updates.items.length === 0) {
      return res.status(400).json({ message: "Invoice mein kam az kam aik item zaroori hai" });
    }
    if (updates.state === "Cancelled" && invoice.payments.length) {
      return res.status(400).json({ message: "Payment wali invoice cancel nahi ho sakti" });
    }

    invoice.set(updates);
    res.json(await invoice.save());
  } catch (error) {
    sendError(res, error);
  }
};

const deleteInvoice = async function (req, res) {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mili" });
    if (invoice.state !== "Draft" || invoice.payments.length) {
      return res.status(400).json({ message: "Sirf unpaid draft invoice delete ho sakti hai" });
    }

    await invoice.deleteOne();
    res.json({ message: "Invoice delete ho gayi", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getInvoices, createInvoice, updateInvoice, deleteInvoice };
