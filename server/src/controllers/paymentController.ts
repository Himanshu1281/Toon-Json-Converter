import { Request, Response } from 'express';
import crypto from 'crypto';
import prisma from '../utils/db';
import { AuthRequest } from '../middleware/authMiddleware';
import axios from 'axios';

// Easebuzz UAT credentials (should be in env, but using placeholders or env vars)
const KEY = process.env.EASEBUZZ_KEY || 'test_key';
const SALT = process.env.EASEBUZZ_SALT || 'test_salt';
const ENV = process.env.EASEBUZZ_ENV || 'test';

export const initiatePayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    let { amount, productinfo, firstname, email, phone } = req.body;
    
    // Sanitize inputs
    amount = parseFloat(amount).toFixed(2);
    productinfo = productinfo.trim();
    firstname = firstname.trim();
    email = email.trim();
    phone = phone.trim();
    
    // Validation (Basic)
    if (!amount || isNaN(parseFloat(amount))) return res.status(400).json({ message: 'Invalid amount' });
    if (!firstname) return res.status(400).json({ message: 'Name is required' });
    if (!email) return res.status(400).json({ message: 'Email is required' });
    if (!phone) return res.status(400).json({ message: 'Phone is required' });
    if (!productinfo) return res.status(400).json({ message: 'Product info is required' });

    const txnid = `TXN_${Date.now()}`;

    console.log('--- Payment Initiation Debug ---');
    console.log('Using Merchant Key:', KEY);
    console.log('Using Salt:', SALT);
    console.log('Env:', ENV);
    console.log('Transaction ID:', txnid);
    console.log('Amount:', amount);


    // Create payment record in DB (pending)
    await prisma.payment.create({
      data: {
        userId,
        transactionId: txnid,
        amount: parseFloat(amount),
        status: 'pending',
        email,
        phone,
      },
    });

    // Generate hash
    // Hash sequence: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5|udf6|udf7|udf8|udf9|udf10|salt
    const hashString = `${KEY}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${SALT}`;
    console.log('Generated Hash String:', hashString);
    const hash = crypto.createHash('sha512').update(hashString).digest('hex');

    const formData = new URLSearchParams();
    formData.append('key', KEY);
    formData.append('txnid', txnid);
    formData.append('amount', amount);
    formData.append('productinfo', productinfo);
    formData.append('firstname', firstname);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('udf1', '');
    formData.append('udf2', '');
    formData.append('udf3', '');
    formData.append('udf4', '');
    formData.append('udf5', '');
    formData.append('udf6', '');
    formData.append('udf7', '');
    formData.append('udf8', '');
    formData.append('udf9', '');
    formData.append('udf10', '');
    formData.append('hash', hash);
    formData.append('surl', `http://localhost:5000/api/payment/success`);
    formData.append('furl', `http://localhost:5000/api/payment/failure`);

    const easebuzzUrl = 'https://testpay.easebuzz.in/payment/initiateLink';
    
    const response = await axios.post(easebuzzUrl, formData, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
        }
    });

    console.log('Easebuzz Response:', response.data);

    if (response.data.status === 1) {
        // Success, return the access key or redirect URL
        // Easebuzz returns 'data' which is the access key
        const accessKey = response.data.data;
        const paymentUrl = `https://testpay.easebuzz.in/pay/${accessKey}`;
        res.json({ url: paymentUrl });
    } else {
        res.status(400).json({ message: response.data.data || 'Payment initiation failed' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const paymentSuccess = async (req: Request, res: Response) => {
  try {
    console.log('--- Payment Success Callback Received ---');
    console.log('Body:', req.body);
    const { txnid, status, hash } = req.body;
    // Verify hash (reverse hash)
    // salt|status|||||||||||email|firstname|productinfo|amount|txnid|key
    
    // Update DB
    await prisma.payment.update({
      where: { transactionId: txnid },
      data: { status: 'success' },
    });

    // Redirect to frontend dashboard
    res.redirect('http://localhost:5173/dashboard?payment=success');
  } catch (error) {
    console.error(error);
    res.redirect('http://localhost:5173/dashboard?payment=error');
  }
};

export const paymentFailure = async (req: Request, res: Response) => {
  try {
    const { txnid } = req.body;
    await prisma.payment.update({
      where: { transactionId: txnid },
      data: { status: 'failed' },
    });
    res.redirect('http://localhost:5173/dashboard?payment=failed');
  } catch (error) {
    console.error(error);
    res.redirect('http://localhost:5173/dashboard?payment=error');
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { txnid } = req.body;
    const payment = await prisma.payment.findUnique({ where: { transactionId: txnid } });
    if (!payment) {
        res.status(404).json({ message: 'Payment not found' });
        return;
    }

    // Hash: key|txnid|amount|email|phone|salt
    const hashString = `${KEY}|${txnid}|${payment.amount}|${payment.email}|${payment.phone}|${SALT}`;
    const hash = crypto.createHash('sha512').update(hashString).digest('hex');

    const response = await axios.post('https://testdashboard.easebuzz.in/transaction/v1/retrieve', new URLSearchParams({
      key: KEY,
      txnid: txnid,
      amount: String(payment.amount),
      email: payment.email || 'test@example.com',
      phone: payment.phone || '1234567890',
      hash: hash,
    }), {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
        }
    });

    if (response.data.status === true) {
        await prisma.payment.update({
            where: { transactionId: txnid },
            data: { status: 'success' }
        });
    }

    res.json(response.data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Verification failed' });
  }
};

export const checkPaymentStatus = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    console.log(`Checking payment status for user: ${userId}`);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const payment = await prisma.payment.findFirst({
      where: {
        userId,
        status: 'success',
        isConsumed: false,
      },
    });

    res.json({ hasPaid: !!payment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
