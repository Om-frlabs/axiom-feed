import cron from 'node-cron';
import { ingestAllSources } from './ingestion';

let isRunning = false;
let scheduledTask: cron.ScheduledTask | null = null;

/**
 * Start the RSS ingestion cron job (every 15 minutes)
 */
export function startIngestionCron(): void {
  if (scheduledTask) {
    console.log('[Cron] Ingestion cron already running');
    return;
  }

  scheduledTask = cron.schedule('*/15 * * * *', async () => {
    if (isRunning) {
      console.log('[Cron] Skipping ingestion — previous run still in progress');
      return;
    }

    isRunning = true;
    console.log('[Cron] Starting RSS ingestion...');

    try {
      const results = await ingestAllSources();
      const totalNew = results.reduce((sum, r) => sum + r.newArticles, 0);
      const totalErrors = results.reduce((sum, r) => sum + r.errors, 0);

      console.log(
        `[Cron] Ingestion complete: ${results.length} sources, ${totalNew} new articles, ${totalErrors} errors`
      );
    } catch (error) {
      console.error('[Cron] Ingestion failed:', error);
    } finally {
      isRunning = false;
    }
  });

  console.log('[Cron] RSS ingestion scheduled every 15 minutes');
}

/**
 * Stop the ingestion cron job
 */
export function stopIngestionCron(): void {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    console.log('[Cron] RSS ingestion stopped');
  }
}

/**
 * Trigger a manual ingestion run
 */
export async function triggerIngestion(): Promise<{
  results: Array<{
    sourceId: string;
    sourceName: string;
    newArticles: number;
    errors: number;
  }>;
  totalNew: number;
  totalErrors: number;
}> {
  if (isRunning) {
    throw new Error('Ingestion already in progress');
  }

  isRunning = true;
  try {
    const results = await ingestAllSources();
    const totalNew = results.reduce((sum, r) => sum + r.newArticles, 0);
    const totalErrors = results.reduce((sum, r) => sum + r.errors, 0);

    return {
      results: results.map((r) => ({
        sourceId: r.sourceId,
        sourceName: r.sourceName,
        newArticles: r.newArticles,
        errors: r.errors,
      })),
      totalNew,
      totalErrors,
    };
  } finally {
    isRunning = false;
  }
}
