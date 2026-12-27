// teeno controllers ka common code
function pick(body, fields) {
  const data = {};
  fields.forEach(function (key) {
    if (body[key] !== undefined) data[key] = body[key];
  });
  return data;
}

function sendError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === "VersionError" || error.code === 11000) {
    return res.status(409).json({ message: "Record badal gaya hai, dobara try karein" });
  }
  console.error(error);
  res.status(500).json({ message: "Server error" });
}

// Vercel UTC par chalta hai, is liye Pakistan ki date
function today(addDays) {
  const d = new Date(Date.now() + (addDays || 0) * 86400000);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}

// number jaise QT-2026-0001
async function nextNumber(Model, prefix) {
  const start = prefix + "-" + today().slice(0, 4) + "-";
  const last = await Model.findOne({ number: new RegExp("^" + start) }).sort({ number: -1 });
  const n = last ? Number(last.number.split("-")[2]) + 1 : 1;
  return start + String(n).padStart(4, "0");
}

function paisa(n) {
  return Math.round((Number(n) || 0) * 100);
}

// frontend wali calculation, paisa mein
function balancePaisa(invoice) {
  const sub = invoice.items.reduce(function (s, i) {
    return s + Math.round(i.qty * paisa(i.price));
  }, 0);
  const after = sub - Math.round((sub * invoice.discount) / 100);
  const total = after + Math.round((after * invoice.tax) / 100);
  return invoice.payments.reduce(function (s, p) {
    return s - paisa(p.amount);
  }, total);
}

module.exports = { pick, sendError, today, nextNumber, paisa, balancePaisa };
