import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import authRoutes from './routes/authRoutes';
import paymentRoutes from './routes/paymentRoutes';
import parserRoutes from './routes/parserRoutes';

app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/parse', parserRoutes);

app.get('/', (req, res) => {
  res.send('TOON Parser API is running');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
