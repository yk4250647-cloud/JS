import express from 'express';
import {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword
} from '../controllers/auth.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', register);
router.get('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/protected', authenticate, (req, res) => {
  res.json({ message: 'Protected', user: req.user });
});

router.get('/admin', authenticate, authorize('admin'), (req, res) => {
  res.json({ message: 'Admin only' });
});

export default router;
