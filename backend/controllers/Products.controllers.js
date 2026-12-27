const Product = require("../models/Product.model");
const { pick, sendError } = require("../utils/helpers");

const FIELDS = ["name", "type", "category", "price", "billing", "status", "sku", "description"];

const getProducts = async function (req, res) {
  try {
    res.json(await Product.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createProduct = async function (req, res) {
  try {
    const data = pick(req.body, FIELDS);
    if (!data.sku) data.sku = "ITM-" + String(Date.now()).slice(-4);
    res.status(201).json(await Product.create(data));
  } catch (error) {
    sendError(res, error);
  }
};

const updateProduct = async function (req, res) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: "Item nahi mila" });
    res.json(product);
  } catch (error) {
    sendError(res, error);
  }
};

const deleteProduct = async function (req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Item nahi mila" });
    res.json({ message: "Item delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getProducts, createProduct, updateProduct, deleteProduct };
