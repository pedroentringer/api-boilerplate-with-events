import { Job, Queue, Worker, WorkerOptions } from 'bullmq';
import { APP_NAME } from './constants';

const CONNECTION_CONFIG = {
  host: process.env.REDIS_HOST ?? '',
  port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 0,
  password: process.env.REDIS_PASSWORD ?? '',
};

export class QueueController {
  private queue: Queue;

  constructor(name: string) {
    this.queue = new Queue(this.buildQueueName(name), {
      connection: CONNECTION_CONFIG,
      defaultJobOptions: { attempts: 3 },
    });
  }

  /**
   * Generic - NOT USE THIS
   * @param jobName
   * @param data
   * @returns
   */
  public addJob(jobName: string, data: unknown) {
    return this.queue.add(jobName, data);
  }

  public createWorker<T, R>(
    process: (job: Job<T, R, string>) => Promise<R>,
    options: Omit<WorkerOptions, 'connection'> = {},
  ) {
    const worker = new Worker(
      this.queue.name,
      async (job: Job<T, R, string>) => {
        const result = await process(job);
        return result;
      },
      { ...options, autorun: true, concurrency: 3, connection: CONNECTION_CONFIG },
    );

    return worker;
  }

  public getQueue() {
    return this.queue;
  }

  private buildQueueName(name: string) {
    return `${name}-${APP_NAME}`;
  }
}
