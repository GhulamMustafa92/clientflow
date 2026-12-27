const { pick, sendError } = require("./helpers");

// aam list / create / update / delete
function crud(Model, fields) {
  return {
    getAll: async function (req, res) {
      try {
        res.json(await Model.find().sort({ createdAt: -1 }));
      } catch (error) {
        sendError(res, error);
      }
    },
    create: async function (req, res) {
      try {
        res.status(201).json(await Model.create(pick(req.body, fields)));
      } catch (error) {
        sendError(res, error);
      }
    },
    update: async function (req, res) {
      try {
        const item = await Model.findById(req.params.id);
        if (!item) return res.status(404).json({ message: "Record nahi mila" });
        item.set(pick(req.body, fields));
        res.json(await item.save());
      } catch (error) {
        sendError(res, error);
      }
    },
    remove: async function (req, res) {
      try {
        const item = await Model.findByIdAndDelete(req.params.id);
        if (!item) return res.status(404).json({ message: "Record nahi mila" });
        res.json({ message: "Delete ho gaya", id: req.params.id });
      } catch (error) {
        sendError(res, error);
      }
    },
  };
}

module.exports = crud;
