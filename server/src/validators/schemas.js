import { z } from 'zod';

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
    email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
    confirmPassword: z.string().min(8, 'Confirm password is required.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, 'Invalid reset token.'),
    password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const verifyEmailSchema = z.object({
  token: z.string().min(10, 'Invalid verification token.'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(20).optional().nullable(),
  bio: z.string().trim().max(500).optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(80),
  description: z.string().trim().max(300).optional().nullable(),
  type: z.enum(['MATERIAL', 'QUIZ', 'BOTH']).default('BOTH'),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3, 'Title is required.').max(180),
  description: z.string().trim().min(5, 'Description is required.').max(5000),
  isImportant: z.boolean().default(false),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  publishDate: z.string().optional().nullable(),
  expiryDate: z.string().optional().nullable(),
});

export const quizSchema = z.object({
  title: z.string().trim().min(3, 'Quiz title is required.').max(180),
  description: z.string().trim().min(5, 'Quiz description is required.').max(2000),
  categoryId: z.coerce.number().int().positive(),
  durationMinutes: z.coerce.number().int().min(1).max(300),
  marksPerQuestion: z.coerce.number().min(0.25).max(100),
  negativeMarks: z.coerce.number().min(0).max(100),
  passingPercentage: z.coerce.number().min(0).max(100),
  maxAttempts: z.coerce.number().int().min(0).max(100),
  shuffleQuestions: z.boolean().default(false),
  shuffleOptions: z.boolean().default(false),
  showAnswersAfterSubmission: z.boolean().default(true),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});

export const questionSchema = z.object({
  questionText: z.string().trim().min(3, 'Question text is required.').max(3000),
  explanation: z.string().trim().max(2000).optional().nullable(),
  marks: z.coerce.number().min(0.25).max(100).default(1),
  negativeMarks: z.coerce.number().min(0).max(100).default(0),
  position: z.coerce.number().int().min(1).optional(),
  options: z
    .array(
      z.object({
        optionText: z.string().trim().min(1, 'Option text cannot be empty.').max(500),
        isCorrect: z.boolean(),
      })
    )
    .min(2, 'At least 2 options are required.')
    .max(6, 'Maximum 6 options allowed.')
    .refine((opts) => opts.filter((o) => o.isCorrect).length === 1, {
      message: 'Exactly one option must be marked as correct.',
    }),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(20).optional().nullable(),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(5).max(2000),
});
