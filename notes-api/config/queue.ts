import Queue from "bull";
import { env } from "./env";

// Redis connection options
const redisOptions = {
  host: env.REDIS_HOST || "localhost",
  port: parseInt(env.REDIS_PORT || "6379"),
  password: env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
};

// Export queue for background job processing
export const exportQueue = new Queue("exports", {
  redis: redisOptions,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 500, // Keep last 500 failed jobs
  },
});

export default exportQueue;
