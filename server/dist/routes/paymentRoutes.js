"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const paymentController_1 = require("../controllers/paymentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
router.post('/initiate', authMiddleware_1.authenticate, paymentController_1.initiatePayment);
router.post('/success', paymentController_1.paymentSuccess); // Easebuzz posts to this
router.post('/failure', paymentController_1.paymentFailure); // Easebuzz posts to this
router.post('/verify', paymentController_1.verifyPayment);
router.get('/status', authMiddleware_1.authenticate, paymentController_1.checkPaymentStatus);
exports.default = router;
