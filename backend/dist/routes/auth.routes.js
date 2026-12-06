import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { changePasswordSchema, forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema, } from '../validation/schemas.js';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME, createUserSession, ensureCsrfCookie, hashSessionToken, requireAuth, } from '../middleware/auth.js';
import { assertEmailConfigured, sendPasswordResetEmail, } from '../services/email.js';
export const authRouter = Router();
const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    message: {
        error: {
            code: 'RATE_LIMITED',
            message: 'Too many authentication attempts. Please wait a few minutes and try again.',
        },
    },
});
authRouter.get('/csrf', (req, res) => {
    const csrfToken = ensureCsrfCookie(req, res);
    res.json({ csrfToken });
});
authRouter.post('/register', authRateLimiter, async (req, res, next) => {
    try {
        const data = registerSchema.parse(req.body);
        const existing = await prisma.user.findUnique({
            where: { email: data.email },
            select: { id: true },
        });
        if (existing) {
            throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email address already exists.');
        }
        const passwordHash = await bcrypt.hash(data.password, 12);
        // Role is strictly USER and accountStatus is PENDING on public registration
        const user = await prisma.user.create({
            data: {
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                passwordHash,
                role: 'USER',
                accountStatus: 'PENDING',
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                accountStatus: true,
                createdAt: true,
            },
        });
        res.status(201).json({
            pendingApproval: true,
            message: 'Registration details saved! Your account is awaiting administrator approval before signing in.',
            user,
        });
    }
    catch (err) {
        next(err);
    }
});
authRouter.post('/login', authRateLimiter, async (req, res, next) => {
    try {
        const data = loginSchema.parse(req.body);
        const user = await prisma.user.findUnique({
            where: { email: data.email },
        });
        if (!user) {
            throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
        }
        const isValid = await bcrypt.compare(data.password, user.passwordHash);
        if (!isValid) {
            throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
        }
        if (user.accountStatus === 'PENDING') {
            throw new AppError(403, 'ACCOUNT_PENDING', 'Your registration is saved and awaiting administrator approval.');
        }
        if (user.accountStatus === 'REJECTED') {
            throw new AppError(403, 'ACCOUNT_REJECTED', user.accountReviewNote
                ? `Your account was not approved: ${user.accountReviewNote}`
                : 'Your account registration was not approved by the administrator.');
        }
        // Rotate any existing session cookie token
        const oldRawToken = req.cookies?.[SESSION_COOKIE_NAME];
        if (typeof oldRawToken === 'string' && oldRawToken.length > 0) {
            await prisma.session
                .deleteMany({ where: { tokenHash: hashSessionToken(oldRawToken) } })
                .catch(() => undefined);
        }
        await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        const csrfToken = await createUserSession(user.id, res);
        res.json({
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                accountStatus: user.accountStatus,
                createdAt: user.createdAt,
            },
            csrfToken,
        });
    }
    catch (err) {
        next(err);
    }
});
authRouter.post('/forgot-password', authRateLimiter, async (req, res, next) => {
    try {
        const data = forgotPasswordSchema.parse(req.body);
        assertEmailConfigured();
        const user = await prisma.user.findUnique({
            where: { email: data.email },
            select: { id: true, fullName: true, email: true },
        });
        if (user) {
            const token = randomBytes(32).toString('base64url');
            const tokenHash = createHash('sha256').update(token).digest('hex');
            const now = new Date();
            const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);
            await prisma.$transaction(async (tx) => {
                await tx.passwordResetToken.updateMany({
                    where: { userId: user.id, usedAt: null },
                    data: { usedAt: now },
                });
                await tx.passwordResetToken.create({
                    data: { userId: user.id, tokenHash, expiresAt },
                });
            });
            const rawFrontendUrl = env.FRONTEND_URL.split(',')[0].trim();
            const baseFrontendUrl = /^https?:\/\//i.test(rawFrontendUrl)
                ? rawFrontendUrl
                : `https://${rawFrontendUrl}`;
            const resetUrl = new URL('/reset-password', baseFrontendUrl);
            resetUrl.searchParams.set('token', token);
            await sendPasswordResetEmail({
                email: user.email,
                fullName: user.fullName,
                resetUrl: resetUrl.toString(),
            });
        }
        res.json({
            message: 'If an account exists for that email, a password reset link has been sent.',
        });
    }
    catch (err) {
        next(err);
    }
});
authRouter.post('/reset-password', authRateLimiter, async (req, res, next) => {
    try {
        const data = resetPasswordSchema.parse(req.body);
        const tokenHash = createHash('sha256').update(data.token).digest('hex');
        const now = new Date();
        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { tokenHash },
        });
        if (!resetToken || resetToken.usedAt || resetToken.expiresAt <= now) {
            throw new AppError(400, 'INVALID_OR_EXPIRED_RESET_TOKEN', 'This password reset link is invalid or has expired. Request a new one.');
        }
        const passwordHash = await bcrypt.hash(data.newPassword, 12);
        await prisma.$transaction(async (tx) => {
            const consumedToken = await tx.passwordResetToken.updateMany({
                where: {
                    id: resetToken.id,
                    tokenHash,
                    usedAt: null,
                    expiresAt: { gt: now },
                },
                data: { usedAt: now },
            });
            if (consumedToken.count !== 1) {
                throw new AppError(400, 'INVALID_OR_EXPIRED_RESET_TOKEN', 'This password reset link is invalid or has expired. Request a new one.');
            }
            await tx.user.update({
                where: { id: resetToken.userId },
                data: { passwordHash },
            });
            await tx.session.deleteMany({ where: { userId: resetToken.userId } });
            await tx.passwordResetToken.updateMany({
                where: { userId: resetToken.userId, usedAt: null },
                data: { usedAt: now },
            });
        });
        res.json({ message: 'Password reset successfully. You can now sign in.' });
    }
    catch (err) {
        next(err);
    }
});
authRouter.post('/change-password', authRateLimiter, requireAuth, async (req, res, next) => {
    try {
        const data = changePasswordSchema.parse(req.body);
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
        });
        if (!user) {
            throw new AppError(404, 'USER_NOT_FOUND', 'User account not found.');
        }
        if (!(await bcrypt.compare(data.currentPassword, user.passwordHash))) {
            throw new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect.');
        }
        const passwordHash = await bcrypt.hash(data.newPassword, 12);
        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: user.id },
                data: { passwordHash },
            });
            await tx.session.deleteMany({ where: { userId: user.id } });
        });
        const csrfToken = await createUserSession(user.id, res);
        res.json({
            message: 'Password changed. Other active sessions have been signed out.',
            csrfToken,
        });
    }
    catch (err) {
        next(err);
    }
});
authRouter.post('/logout', async (req, res, next) => {
    try {
        const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
        if (typeof rawToken === 'string' && rawToken.length > 0) {
            await prisma.session
                .deleteMany({ where: { tokenHash: hashSessionToken(rawToken) } })
                .catch(() => undefined);
        }
        res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
        res.clearCookie(CSRF_COOKIE_NAME, { path: '/' });
        res.json({ message: 'Signed out successfully.' });
    }
    catch (err) {
        next(err);
    }
});
authRouter.get('/me', (req, res) => {
    const csrfToken = ensureCsrfCookie(req, res);
    res.json({
        user: req.user ?? null,
        csrfToken,
    });
});
