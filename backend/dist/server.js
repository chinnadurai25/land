import { env } from './config/env.js';
import { createApp } from './app.js';
import { execSync } from 'child_process';
// Run DB migrations automatically on startup in production
if (env.NODE_ENV === 'production') {
    try {
        console.log('Running Prisma migrations...');
        execSync('npx prisma migrate deploy', { stdio: 'inherit' });
        console.log('Migrations complete.');
    }
    catch (err) {
        console.warn('[WARNING] prisma migrate deploy failed — continuing anyway. Tables may already exist.', err);
    }
}
const app = createApp();
app.listen(env.PORT, () => {
    console.log(`Landnest API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});
