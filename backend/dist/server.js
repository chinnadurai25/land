import { env } from './config/env.js';
import { createApp } from './app.js';
import { prisma } from './lib/prisma.js';
async function ensurePasswordResetTable() {
    try {
        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`PasswordResetToken\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`userId\` VARCHAR(191) NOT NULL,
        \`tokenHash\` CHAR(64) NOT NULL,
        \`expiresAt\` DATETIME(3) NOT NULL,
        \`usedAt\` DATETIME(3) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        UNIQUE INDEX \`PasswordResetToken_tokenHash_key\`(\`tokenHash\`),
        INDEX \`PasswordResetToken_userId_usedAt_idx\`(\`userId\`, \`usedAt\`),
        INDEX \`PasswordResetToken_expiresAt_idx\`(\`expiresAt\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`PasswordResetToken_userId_fkey\`
          FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`)
          ON DELETE CASCADE ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    }
    catch (err) {
        console.error('Failed to ensure PasswordResetToken table:', err instanceof Error ? err.message : err);
    }
}
const app = createApp();
await ensurePasswordResetTable();
app.listen(env.PORT, () => {
    console.log(`Landnest API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});
