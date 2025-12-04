import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../utils/db';
import { Lexer } from '../parser/Lexer';
import { Parser } from '../parser/Parser';
import { Generator } from '../parser/Generator';

const checkPayment = async (userId: number) => {
  const payment = await prisma.payment.findFirst({
    where: {
      userId,
      status: 'success',
      isConsumed: false,
    },
  });
  return payment;
};

export const parseToon = async (req: AuthRequest, res: Response) => {
  try {
    console.log('--- Parse TOON Request ---');
    console.log('Body:', req.body);
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const payment = await checkPayment(userId);
    if (!payment) {
      return res.status(403).json({ message: 'Payment required to access parser' });
    }

    const { input } = req.body;
    if (!input) return res.status(400).json({ message: 'Input is required' });

    const lexer = new Lexer(input);
    const tokens = lexer.tokenize();
    const parser = new Parser(tokens);
    const ast = parser.parse();

    // Consume payment
    await prisma.payment.update({
      where: { id: payment.id },
      data: { isConsumed: true },
    });

    res.json({ tokens, ast });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const parseJson = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const payment = await checkPayment(userId);
    if (!payment) {
      return res.status(403).json({ message: 'Payment required to access parser' });
    }

    const { input } = req.body;
    if (!input) return res.status(400).json({ message: 'Input is required' });

    let jsonObj;
    try {
      jsonObj = typeof input === 'string' ? JSON.parse(input) : input;
    } catch (e) {
      return res.status(400).json({ message: 'Invalid JSON input' });
    }

    const generator = new Generator();
    const toon = generator.generate(jsonObj);

    // Consume payment
    await prisma.payment.update({
      where: { id: payment.id },
      data: { isConsumed: true },
    });

    res.json({ toon });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
