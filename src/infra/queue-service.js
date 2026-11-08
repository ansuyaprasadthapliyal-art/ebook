/**
 * Liréa Books — Async Background Job Queue Engine
 * Handles asynchronous background processing (invoice receipt generation,
 * Whispersync audit logging, book search re-indexing) with automatic retry
 * and Dead Letter Queue (DLQ) isolation.
 */

class BackgroundJobQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
    this.handlers = new Map();
    this.completed = [];
    this.deadLetterQueue = [];
    this.maxRetries = 3;
    this.concurrency = 2;
    this.activeWorkers = 0;
  }

  /**
   * Registers a worker handler for a specific job type
   * @param {string} jobType
   * @param {Function} handler async (payload) => Promise<any>
   */
  registerWorker(jobType, handler) {
    this.handlers.set(jobType, handler);
  }

  /**
   * Enqueues a job for background execution
   * @param {string} type
   * @param {Object} payload
   * @param {number} priority higher number = higher priority
   */
  enqueue(type, payload = {}, priority = 0) {
    const job = {
      id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      payload,
      priority,
      status: 'pending',
      attempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      error: null,
    };

    this.queue.push(job);
    this.queue.sort((a, b) => b.priority - a.priority);
    this.tick();
    return job.id;
  }

  async tick() {
    if (this.activeWorkers >= this.concurrency || this.queue.length === 0) return;

    const job = this.queue.shift();
    if (!job) return;

    this.activeWorkers++;
    job.status = 'running';
    job.attempts++;
    job.updatedAt = new Date().toISOString();

    const handler = this.handlers.get(job.type);

    try {
      if (!handler) {
        throw new Error(`No worker registered for job type: ${job.type}`);
      }

      const result = await handler(job.payload);
      job.status = 'completed';
      job.result = result;
      job.completedAt = new Date().toISOString();

      this.completed.push(job);
      if (this.completed.length > 100) this.completed.shift();
    } catch (err) {
      console.warn(`[Job Queue] Job ${job.id} (${job.type}) failed attempt ${job.attempts}:`, err.message);
      job.error = err.message;

      if (job.attempts < this.maxRetries) {
        job.status = 'retry';
        // Exponential backoff
        setTimeout(() => {
          this.queue.push(job);
          this.tick();
        }, Math.pow(2, job.attempts) * 1000);
      } else {
        job.status = 'failed';
        job.failedAt = new Date().toISOString();
        this.deadLetterQueue.push(job);
        if (this.deadLetterQueue.length > 50) this.deadLetterQueue.shift();
      }
    } finally {
      this.activeWorkers--;
      this.tick();
    }
  }

  getMetrics() {
    return {
      pending: this.queue.length,
      activeWorkers: this.activeWorkers,
      completedCount: this.completed.length,
      deadLetterQueueCount: this.deadLetterQueue.length,
      registeredWorkers: Array.from(this.handlers.keys()),
    };
  }
}

export const jobQueue = new BackgroundJobQueue();

// Register Default Background Handlers
jobQueue.registerWorker('generate_receipt', async (payload) => {
  // Simulates asynchronous invoice creation and dispatch
  return {
    receiptId: payload.receipt || `rcpt_${Date.now()}`,
    status: 'generated',
    processedAt: new Date().toISOString(),
  };
});

jobQueue.registerWorker('sync_reading_audit', async (payload) => {
  // Processes user whispersync audits asynchronously
  return {
    userId: payload.userId,
    bookId: payload.bookId,
    synced: true,
  };
});
