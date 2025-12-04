"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const parserController_1 = require("../controllers/parserController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
router.post('/toon-to-json', authMiddleware_1.authenticate, parserController_1.parseToon);
router.post('/json-to-toon', authMiddleware_1.authenticate, parserController_1.parseJson);
exports.default = router;
