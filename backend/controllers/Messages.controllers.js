const mongoose = require("mongoose");
const Message = require("../models/Message.model");

const getMessages = async function (req, res) {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Messages load nahi ho sakay" });
  }
};

const createMessage = async function (req, res) {
  try {
    const message = await Message.create({
      contactId: req.body.contactId,
      name: req.body.name,
      channel: req.body.channel,
      subject: req.body.subject,
      body: req.body.body,
    });
    res.status(201).json(message);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Message save nahi ho saka" });
  }
};

const deleteMessage = async function (req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }
    const message = await Message.findByIdAndDelete(id);
    if (!message) {
      return res.status(404).json({ message: "Message nahi mila" });
    }
    res.json({ message: "Message delete ho gaya", id: id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Message delete nahi ho saka" });
  }
};

module.exports = { getMessages, createMessage, deleteMessage };