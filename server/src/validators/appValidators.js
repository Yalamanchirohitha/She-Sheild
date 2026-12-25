import { z } from 'zod';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} from '../models/Complaint.js';
import { SOS_STATUSES } from '../models/SosAlert.js';

export const createComplaintSchema = z.object({
  category: z.enum(COMPLAINT_CATEGORIES),
  priority: z.enum(COMPLAINT_PRIORITIES).default('Low'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(180),
  description: z.string().trim().min(10, 'Please provide at least 10 characters of detail.').max(5000),
  latitude: z
    .union([z.string(), z.number()])
    .optional()
    .nullable()
    .transform((v) => {
      if (v === '' || v === null || v === undefined) return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= -90 && n <= 90 ? n : null;
    }),
  longitude: z
    .union([z.string(), z.number()])
    .optional()
    .nullable()
    .transform((v) => {
      if (v === '' || v === null || v === undefined) return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= -180 && n <= 180 ? n : null;
    }),
  isAnonymous: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true' || v === '1' || v === 'on'),
});

export const updateComplaintSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES).optional(),
  priority: z.enum(COMPLAINT_PRIORITIES).optional(),
  adminRemark: z.string().trim().max(2000).optional(),
  assignedTo: z.string().trim().nullable().optional(),
});

export const triggerSosSchema = z.object({
  message: z.string().trim().max(500).optional().default(''),
  latitude: z.number().min(-90).max(90).nullable().optional().default(null),
  longitude: z.number().min(-180).max(180).nullable().optional().default(null),
  accuracy: z.number().min(0).max(100000).nullable().optional().default(null),
});

export const updateSosSchema = z.object({
  status: z.enum(SOS_STATUSES),
  responderNote: z.string().trim().max(1000).optional().default(''),
});

export const emergencyContactSchema = z.object({
  department: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(3).max(30),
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
});

export const safetyResourceSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(5).max(2000),
  link: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(
      (v) => {
        if (!v) return true;
        try {
          const parsed = new URL(v);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      },
      { message: 'Link must start with http:// or https://' }
    ),
});
