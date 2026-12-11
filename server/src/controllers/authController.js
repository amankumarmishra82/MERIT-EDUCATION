import bcrypt from 'bcryptjs';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import {
  AUTH_COOKIE_NAME,
  generateRandomToken,
  getAuthCookieOptions,
  hashToken,
  signAuthToken,
} from '../utils/security.js';
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/emailService.js';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  verifyEmailSchema,
} from '../validators/schemas.js';

export async function signup(req, res, next) {
  try {
    const data = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        passwordHash,
        role: 'STUDENT', // Public signups are strictly restricted to STUDENT
        emailVerified: true,
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        emailVerified: true,
        phone: true,
        bio: true,
      },
    });

    const token = signAuthToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.status(201).json({
      message: 'Account created and logged in successfully!',
      user,
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = verifyEmailSchema.parse(req.body);
    const tokenHash = hashToken(token);

    const user = await prisma.user.findFirst({
      where: {
        verificationTokenHash: tokenHash,
        verificationExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({ message: 'Verification link is invalid or has expired.' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationTokenHash: null,
        verificationExpiresAt: null,
      },
    });

    return res.json({ message: 'Email verified successfully! You can now log in.' });
  } catch (err) {
    return next(err);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.json({ message: 'If an unverified account exists, a verification link was sent.' });
    }

    if (user.emailVerified) {
      return res.json({ message: 'This email is already verified. Please log in.' });
    }

    const rawToken = generateRandomToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationTokenHash: hashToken(rawToken),
        verificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const mailResult = await sendVerificationEmail(user, rawToken);
    const payload = { message: 'A new verification link has been sent to your email.' };
    if (env.NODE_ENV !== 'production' && mailResult.fallback) {
      payload.devVerificationLink = mailResult.relativeLink;
    }
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signAuthToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.json({
      message: 'Logged in successfully.',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        phone: user.phone,
        bio: user.bio,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.COOKIE_SAMESITE,
    secure: env.COOKIE_SECURE,
    path: '/',
  });
  return res.json({ message: 'Logged out successfully.' });
}

export function me(req, res) {
  if (!req.user) {
    return res.json({ user: null });
  }
  return res.json({ user: req.user });
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    const genericMsg =
      'If an account exists with this email, a password reset link has been sent.';

    if (!user || !user.isActive) {
      return res.json({ message: genericMsg });
    }

    const rawToken = generateRandomToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetTokenHash: hashToken(rawToken),
        resetTokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const mailResult = await sendPasswordResetEmail(user, rawToken);
    const payload = { message: genericMsg };
    if (env.NODE_ENV !== 'production' && mailResult.fallback) {
      payload.devResetLink = mailResult.relativeLink;
    }

    return res.json(payload);
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(token);

    const user = await prisma.user.findFirst({
      where: {
        resetTokenHash: tokenHash,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({ message: 'Password reset link is invalid or has expired.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
        emailVerified: true,
      },
    });

    return res.json({ message: 'Password updated successfully. You may now log in.' });
  } catch (err) {
    return next(err);
  }
}
