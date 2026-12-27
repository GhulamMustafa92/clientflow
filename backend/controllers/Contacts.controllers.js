const Contact = require("../models/Contact.model");
const { pick, sendError } = require("../utils/helpers");

const FIELDS = ["name", "email", "phone", "company"];

const getContacts = async function (req, res) {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    sendError(res, error);
  }
};

const createContact = async function (req, res) {
  try {
    res.status(201).json(await Contact.create(pick(req.body, FIELDS)));
  } catch (error) {
    sendError(res, error);
  }
};

const updateContact = async function (req, res) {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      pick(req.body, FIELDS),
      { new: true, runValidators: true }
    );
    if (!contact) return res.status(404).json({ message: "Contact nahi mila" });
    res.json(contact);
  } catch (error) {
    sendError(res, error);
  }
};

const deleteContact = async function (req, res) {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) return res.status(404).json({ message: "Contact nahi mila" });
    res.json({ message: "Contact delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getContacts, createContact, updateContact, deleteContact };
