"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseJson = exports.parseToon = void 0;
const db_1 = __importDefault(require("../utils/db"));
const Lexer_1 = require("../parser/Lexer");
const Parser_1 = require("../parser/Parser");
const Generator_1 = require("../parser/Generator");
const checkPayment = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield db_1.default.payment.findFirst({
        where: {
            userId,
            status: 'success',
            isConsumed: false,
        },
    });
    return payment;
});
const parseToon = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        console.log('--- Parse TOON Request ---');
        console.log('Body:', req.body);
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const payment = yield checkPayment(userId);
        if (!payment) {
            return res.status(403).json({ message: 'Payment required to access parser' });
        }
        const { input } = req.body;
        if (!input)
            return res.status(400).json({ message: 'Input is required' });
        const lexer = new Lexer_1.Lexer(input);
        const tokens = lexer.tokenize();
        const parser = new Parser_1.Parser(tokens);
        const ast = parser.parse();
        // Consume payment
        yield db_1.default.payment.update({
            where: { id: payment.id },
            data: { isConsumed: true },
        });
        res.json({ tokens, ast });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.parseToon = parseToon;
const parseJson = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const payment = yield checkPayment(userId);
        if (!payment) {
            return res.status(403).json({ message: 'Payment required to access parser' });
        }
        const { input } = req.body;
        if (!input)
            return res.status(400).json({ message: 'Input is required' });
        let jsonObj;
        try {
            jsonObj = typeof input === 'string' ? JSON.parse(input) : input;
        }
        catch (e) {
            return res.status(400).json({ message: 'Invalid JSON input' });
        }
        const generator = new Generator_1.Generator();
        const toon = generator.generate(jsonObj);
        // Consume payment
        yield db_1.default.payment.update({
            where: { id: payment.id },
            data: { isConsumed: true },
        });
        res.json({ toon });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.parseJson = parseJson;
