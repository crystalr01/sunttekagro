import cron from 'node-cron';
import prisma from '../config/prisma.js';

export const initCleanupJob = () => {
  const GRACE_PERIOD_DAYS = process.env.GRACE_PERIOD_DAYS ? parseInt(process.env.GRACE_PERIOD_DAYS, 10) : 30;

  // Run every night at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cleanup Job] Running daily check for expired deactivated accounts...');
    try {
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() - GRACE_PERIOD_DAYS);

      // Find accounts where deactivatedAt is older than GRACE_PERIOD_DAYS
      const expiredUsers = await prisma.user.findMany({
        where: {
          status: 'DEACTIVATED',
          deactivatedAt: {
            lte: expirationDate,
          },
        },
      });

      if (expiredUsers.length > 0) {
        console.log(`[Cleanup Job] Found ${expiredUsers.length} accounts to permanently delete.`);
        
        for (const user of expiredUsers) {
          await prisma.user.delete({
            where: { id: user.id },
          });
          console.log(`[Cleanup Job] Permanently deleted user: ${user.email}`);
        }
      } else {
        console.log('[Cleanup Job] No expired accounts found.');
      }
    } catch (error) {
      console.error('[Cleanup Job] Error during cleanup:', error);
    }
  });

  console.log('[Cleanup Job] Initialized and scheduled to run at midnight daily.');
};
