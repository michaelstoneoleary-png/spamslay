import Bull from 'bull';

export interface SubmissionJobData {
  userId: string;
  removalRequestId: string;
  brokerId: string;
}

export const submissionQueue = new Bull<SubmissionJobData>('broker-submissions', {
  redis: process.env.REDIS_URL ?? 'redis://localhost:6379',
  defaultJobOptions: {
    attempts: 4,
    backoff: {
      type: 'exponential',
      delay: 3600000, // 1 hour initial
    },
    removeOnComplete: false,
    removeOnFail: false,
  },
});
