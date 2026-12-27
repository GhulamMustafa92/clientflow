const express = require("express");
const rateLimit = require("express-rate-limit");
const { chatWithAI } = require("../controllers/AI.controller");

const router = express.Router();

const chatLimiter = rateLimit({
    windowMs: 60000,
    limit: 15,
    message: {
        error: "Too many messages. Please wait a minute."
    }
});

router.post("/", chatLimiter, chatWithAI);

module.exports = router;