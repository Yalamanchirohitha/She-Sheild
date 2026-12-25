import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { User, STAFF_ROLES } from '../models/User.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';
import {
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from '../services/emailService.js';
import { env } from '../config/env.js';

export async function register(req, res, next) {
  try {
    const { name, email, phone, department, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      phone,
      department,
      passwordHash,
      role: 'student',
    });

    // Fire welcome email without blocking registration response.
    sendWelcomeEmail(user).catch(() => {});

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: 'Registration successful. Welcome to SheShield!',
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, portal } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (portal === 'student' && user.role !== 'student') {
      return res.status(401).json({ message: 'Please switch to the Staff / Admin tab to sign in.' });
    }
    if (portal === 'staff' && !STAFF_ROLES.includes(user.role)) {
      return res.status(401).json({ message: 'Please switch to the Student tab to sign in.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Transparently upgrade migrated PHP $2y$ bcrypt hashes to native $2a$ hashes.
    if (user.isLegacyPhpHash()) {
      user.passwordHash = await bcrypt.hash(password, 12);
      await user.save();
    }

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    return res.json({
      message: 'Signed in successfully.',
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  clearAuthCookie(res);
  return res.json({ message: 'Signed out successfully.' });
}

export function me(req, res) {
  return res.json({ user: req.user.toJSON() });
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email, isActive: true });

    // Always return the same generic message to prevent account enumeration.
    const genericMsg =
      'If an account exists for that email, a password reset link has been sent.';

    if (!user) {
      return res.json({ message: genericMsg });
    }

    await PasswordResetToken.deleteMany({ userId: user._id });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail(user, resetUrl);

    return res.json({ message: genericMsg });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = await PasswordResetToken.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired.' });
    }

    const user = await User.findById(record.userId);
    if (!user || !user.isActive) {
      await PasswordResetToken.deleteMany({ userId: record.userId });
      return res.status(400).json({ message: 'Account not found or inactive.' });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();
    await PasswordResetToken.deleteMany({ userId: user._id });

    return res.json({ message: 'Password reset successful. Please sign in.' });
  } catch (err) {
    return next(err);
  }
}
