import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
  return transporter;
}

export async function sendEmail({ to, subject, html, text }) {
  const mailer = getTransporter();
  if (!mailer) {
    console.log(`\n[DEV EMAIL FALLBACK] To: ${to}\nSubject: ${subject}\n${text || html}\n`);
    return { sent: false, fallback: true };
  }

  await mailer.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });
  return { sent: true, fallback: false };
}

export async function sendVerificationEmail(user, rawToken) {
  const relativeLink = `/verify-email?token=${encodeURIComponent(rawToken)}`;
  const fullLink = `${env.APP_URL}${relativeLink}`;

  const result = await sendEmail({
    to: user.email,
    subject: 'Verify your MERIT EDUCATION account',
    text: `Hello ${user.fullName},\n\nWelcome to MERIT EDUCATION! Please verify your email address by visiting:\n${fullLink}\n\nThis link expires in 24 hours.\n`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #172554;">
        <h2 style="color: #102D59;">Welcome to MERIT EDUCATION</h2>
        <p>Hello <strong>${user.fullName}</strong>,</p>
        <p>Thank you for registering for a free student account. Please verify your email address to activate your account:</p>
        <p style="margin: 24px 0;">
          <a href="${fullLink}" style="background: #102D59; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Verify Email Address
          </a>
        </p>
        <p style="font-size: 13px; color: #64748B;">Or copy this link: ${fullLink}</p>
        <p style="font-size: 13px; color: #64748B;">This link expires in 24 hours.</p>
      </div>
    `,
  });

  return { ...result, relativeLink, fullLink };
}

export async function sendPasswordResetEmail(user, rawToken) {
  const relativeLink = `/reset-password?token=${encodeURIComponent(rawToken)}`;
  const fullLink = `${env.APP_URL}${relativeLink}`;

  const result = await sendEmail({
    to: user.email,
    subject: 'Reset your MERIT EDUCATION password',
    text: `Hello ${user.fullName},\n\nReset your password using the following link (valid for 1 hour):\n${fullLink}\n`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #172554;">
        <h2 style="color: #102D59;">Password Reset Request</h2>
        <p>Hello <strong>${user.fullName}</strong>,</p>
        <p>Click the button below to set a new password for your MERIT EDUCATION account:</p>
        <p style="margin: 24px 0;">
          <a href="${fullLink}" style="background: #102D59; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #64748B;">This link expires in 1 hour. If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { ...result, relativeLink, fullLink };
}
