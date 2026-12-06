import nodemailer from 'nodemailer';
import { AppError } from '../lib/errors.js';
import { env } from '../config/env.js';

interface InquiryEmail {
  name: string;
  email: string;
  phone?: string;
  propertyType: string;
  message: string;
}

function getSmtpCredentials() {
  const user = env.SMTP_USER;
  const password = env.SMTP_APP_PASSWORD?.replace(/\s/g, '');
  if (!user || !password) {
    throw new AppError(
      503,
      'EMAIL_NOT_CONFIGURED',
      'Email delivery is not configured. Please try again later.'
    );
  }
  return { user, password };
}

export function assertEmailConfigured() {
  getSmtpCredentials();
}

async function deliverEmail(input: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}) {
  const { user, password } = getSmtpCredentials();
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass: password,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  try {
    await transporter.sendMail({
      from: `Propers.in <${user}>`,
      ...input,
    });
  } catch (error) {
    console.error(
      'Email delivery failed:',
      error instanceof Error ? `${error.name}: ${error.message}` : 'UnknownError'
    );
    throw new AppError(
      503,
      'EMAIL_DELIVERY_FAILED',
      'The email could not be sent right now. Please try again later.'
    );
  } finally {
    transporter.close();
  }
}

export function sendInquiryEmail(inquiry: InquiryEmail) {
  const { user } = getSmtpCredentials();
  return deliverEmail({
    to: env.CONTACT_EMAIL ?? user,
    replyTo: inquiry.email,
    subject: `New property inquiry from ${inquiry.name}`,
    text: [
      'A new inquiry was submitted through the Propers.in contact form.',
      '',
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Phone: ${inquiry.phone || 'Not provided'}`,
      `Property type: ${inquiry.propertyType}`,
      '',
      'Message:',
      inquiry.message,
    ].join('\n'),
  });
}

export function sendPasswordResetEmail(input: {
  email: string;
  fullName: string;
  resetUrl: string;
}) {
  return deliverEmail({
    to: input.email,
    subject: 'Reset your Propers.in password',
    text: [
      `Hello ${input.fullName},`,
      '',
      'We received a request to reset your Propers.in password.',
      `Use this one-time link within 30 minutes: ${input.resetUrl}`,
      '',
      'If you did not request a password reset, you can ignore this email.',
    ].join('\n'),
  });
}
