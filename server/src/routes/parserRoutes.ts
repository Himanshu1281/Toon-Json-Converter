import express from 'express';
import { parseToon, parseJson } from '../controllers/parserController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/toon-to-json', authenticate, parseToon);
router.post('/json-to-toon', authenticate, parseJson);

export default router;
