import { z } from 'zod';
import { ALL_ROLES } from '../models/User.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(160),
  phone: z.string().trim().max(30).optional().default(''),
  department: z.string().trim().max(120).optional().default(''),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  portal: z.enum(['student', 'staff']).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Reset token is missing or invalid.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  phone: z.string().trim().max(30).optional().default(''),
  department: z.string().trim().max(120).optional().default(''),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
});

export const trustedContactSchema = z.object({
  name: z.string().trim().min(2, 'Contact name is required.').max(100),
  relationship: z.string().trim().max(60).optional().default('Family'),
  phone: z.string().trim().min(5, 'Valid phone number is required.').max(30),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .optional()
    .default('')
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: 'Enter a valid email address or leave blank.',
    }),
  notifyOnSos: z.boolean().optional().default(true),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(160),
  phone: z.string().trim().max(30).optional().default(''),
  department: z.string().trim().max(120).optional().default('Campus Safety'),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'security', 'counselor']),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(ALL_ROLES).optional(),
});
