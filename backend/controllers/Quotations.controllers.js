const Quotation = require("../models/Quotation.model");
const Invoice = require("../models/Invoice.model");
const { pick, sendError, today, nextNumber } = require("../utils/helpers");

const FIELDS = ["customerId", "customer", "dealId", "date", "validUntil", "items", "discount", "tax", "notes"];

function notFound(res) {
  return res.status(404).json({ message: "Quotation nahi mili" });
}

const getQuotations = async function (req, res) {
  try {
    res.json(await Quotation.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createQuotation = async function (req, res) {
  try {
    const data = pick(req.body, FIELDS);
    if (data.validUntil < data.date) {
      return res.status(400).json({ message: "Valid until date pehle nahi ho sakti" });
    }
    data.number = await nextNumber(Quotation, "QT");
    res.status(201).json(await Quotation.create(data));
  } catch (error) {
    sendError(res, error);
  }
};

const updateQuotation = async function (req, res) {
  try {
    const quote = await Quotation.findById(req.params.id);
    if (!quote) return notFound(res);
    if (quote.invoiceNumber) {
      return res.status(400).json({ message: "Invoice ban chuki hai, edit nahi ho sakti" });
    }
    quote.set(pick(req.body, FIELDS));
    quote.status = "Draft";
    if (quote.validUntil < quote.date) {
      return res.status(400).json({ message: "Valid until date pehle nahi ho sakti" });
    }
    res.json(await quote.save());
  } catch (error) {
    sendError(res, error);
  }
};

const changeStatus = async function (req, res) {
  try {
    const quote = await Quotation.findById(req.params.id);
    if (!quote) return notFound(res);

    const allowed = { Draft: ["Sent"], Sent: ["Accepted", "Rejected"] };
    const next = req.body.status;
    if (!(allowed[quote.status] || []).includes(next) || quote.validUntil < today()) {
      return res.status(400).json({ message: "Ye status change nahi ho sakta" });
    }
    quote.status = next;
    res.json(await quote.save());
  } catch (error) {
    sendError(res, error);
  }
};

const convertToInvoice = async function (req, res) {
  try {
    const number = await nextNumber(Invoice, "INV");

    // pehle quotation lock karein taake do invoices na banein
    const quote = await Quotation.findOneAndUpdate(
      { _id: req.params.id, status: "Accepted", invoiceNumber: "" },
      { invoiceNumber: number },
      { new: true }
    );
    if (!quote) {
      return res.status(400).json({ message: "Sirf accepted quotation aik dafa convert hoti hai" });
    }

    try {
      const invoice = await Invoice.create({
        number: number,
        customerId: quote.customerId,
        customer: quote.customer,
        dealId: quote.dealId,
        deal: req.body.deal || "",
        date: today(),
        dueDate: today(15),
        terms: "15",
        items: quote.items,
        discount: quote.discount,
        tax: quote.tax,
        notes: quote.notes,
        conditions: "",
        payments: [],
        state: "Draft",
      });
      res.status(201).json({ quotation: quote, invoice: invoice });
    } catch (error) {
      await Quotation.findByIdAndUpdate(quote._id, { invoiceNumber: "" });
      throw error;
    }
  } catch (error) {
    sendError(res, error);
  }
};

const deleteQuotation = async function (req, res) {
  try {
    const quote = await Quotation.findOneAndDelete({
      _id: req.params.id,
      status: "Draft",
      invoiceNumber: "",
    });
    if (!quote) return res.status(400).json({ message: "Sirf draft delete ho sakta hai" });
    res.json({ message: "Quotation delete ho gayi", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  getQuotations,
  createQuotation,
  updateQuotation,
  changeStatus,
  convertToInvoice,
  deleteQuotation,
};
