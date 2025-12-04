import express from 'express';
import { initiatePayment, paymentSuccess, paymentFailure, verifyPayment, checkPaymentStatus } from '../controllers/paymentController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/initiate', authenticate, initiatePayment);
router.post('/success', paymentSuccess); // Easebuzz posts to this
router.post('/failure', paymentFailure); // Easebuzz posts to this
router.post('/verify', verifyPayment);
router.get('/status', authenticate, checkPaymentStatus);

export default router;
