import express from 'express';
import { connectDB } from './src/config/db.js';
import authRoutes from './src/routes/auth.routes.js';

const app = express();
connectDB();

app.use(express.json());
app.use('/auth', authRoutes);

app.listen(3000, () => console.log('Server running on port 3000'));
