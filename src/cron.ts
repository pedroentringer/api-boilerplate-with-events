import cron from 'node-cron';
import updateOpenExchangeRates from './jobs/crons/openExchangeRates';
import generateAcamCSV from './jobs/crons/acam';
import paidTransactionsCSV from './jobs/crons/paidTransactions';
import walletLiquidationStatus from './jobs/crons/walletLiquidationStatus';
import { expiredLinksCronJob } from './jobs/crons/expired-links';
import generateRecurringPayments from './jobs/crons/generateRecurringPayments';

export const registerCrons = async () => {
  console.log('Starting crons');

  if (process.env.DISABLE_CRONS === 'true') {
    console.log('Crons disabled');
    return;
  }

  const timezone = 'America/New_York';
  const timezone_brazil = 'America/Sao_Paulo';

  // a cada 5 min
  cron.schedule(
    '*/3 * * * *',
    async () => {
      await updateOpenExchangeRates();
    },
    { timezone },
  );

  // Disparar sempre 7h, 10h, 13h e 16h
  cron.schedule(
    '0 7,10,13,16 * * *',
    async () => {
      await generateAcamCSV();
    },
    { timezone },
  );

  // Disparar sempre 7h, 10h, 13h e 16h
  cron.schedule(
    '0 7,10,13,16 * * *',
    async () => {
      await paidTransactionsCSV();
    },
    { timezone },
  );

  // Disparar todo dia meia noite
  cron.schedule(
    '0 0 * * *',
    async () => {
      await walletLiquidationStatus();
    },
    { timezone },
  );

  // Disparar todo dia meia noite
  cron.schedule(
    '0 0 * * *',
    async () => {
      await expiredLinksCronJob();
    },
    { timezone },
  );

  // Disparar todo dia 8:00 AM Brazil
  cron.schedule(
    '0 8 * * *',
    async () => {
      await generateRecurringPayments();
    },
    { timezone: timezone_brazil },
  );

  // first run
  await Promise.allSettled([
    updateOpenExchangeRates(),
    walletLiquidationStatus(),
    generateAcamCSV(),
    paidTransactionsCSV(),
    expiredLinksCronJob(),
  ]);
};
