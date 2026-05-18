import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/user.model.js';
import sendEmail from '../utils/sendEmail.js';

const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, 'secret', { expiresIn: '1h' });
};

export const register = async (req, res) => {
  const { email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'User exists' });

  const hash = await bcrypt.hash(password, 10);
  const token = crypto.randomBytes(32).toString('hex');

  await User.create({ email, password: hash, verificationToken: token });

  const link = `http://localhost:3000/auth/verify-email?token=${token}`;
  sendEmail(email, 'Verify Email', link);

  res.json({ message: 'Registered. Verify email.' });
};

export const verifyEmail = async (req, res) => {
  const user = await User.findOne({ verificationToken: req.query.token });
  if (!user) return res.status(400).json({ message: 'Invalid token' });

  user.isVerified = true;
  user.verificationToken = null;
  await user.save();

  res.json({ message: 'Email verified' });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid creds' });

  if (!user.isVerified) return res.status(403).json({ message: 'Verify email' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: 'Invalid creds' });

  res.json({ token: generateToken(user) });
};

export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(400).json({ message: 'User not found' });

  const token = crypto.randomBytes(32).toString('hex');
  user.resetToken = token;
  user.resetTokenExpiry = Date.now() + 3600000;
  await user.save();

  const link = `http://localhost:3000/auth/reset-password?token=${token}`;
  sendEmail(user.email, 'Reset Password', link);

  res.json({ message: 'Reset email sent' });
};

export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  const user = await User.findOne({
    resetToken: token,
    resetTokenExpiry: { $gt: Date.now() }
  });

  if (!user) return res.status(400).json({ message: 'Invalid/expired token' });

  console.log(user)
  // user.password = await bcrypt.hash(newPassword, 10);
  user.resetToken = null;
  user.resetTokenExpiry = null;

  await user.save();

  res.json({ message: 'Password reset success' });
};
