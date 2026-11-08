/**
 * Liréa Books — Observability, System Health & Performance Monitoring
 * Exposes real-time server vitals, latency percentiles, memory benchmarks,
 * and request throughput counters.
 */

class MetricsTracker {
  constructor() {
    this.startTime = Date.now();
    this.totalRequests = 0;
    this.statusCodes = new Map();
    this.latencies = []; // Rolling window of latencies in ms
    this.maxLatencySamples = 500;
  }

  recordRequest(method, path, statusCode, durationMs) {
    this.totalRequests++;
    this.statusCodes.set(statusCode, (this.statusCodes.get(statusCode) || 0) + 1);

    this.latencies.push(durationMs);
    if (this.latencies.length > this.maxLatencySamples) {
      this.latencies.shift();
    }
  }

  getPercentile(pct) {
    if (!this.latencies.length) return 0;
    const sorted = [...this.latencies].sort((a, b) => a - b);
    const index = Math.ceil((pct / 100) * sorted.length) - 1;
    return Number(sorted[Math.max(0, index)].toFixed(2));
  }

  getMetrics() {
    const mem = process.memoryUsage();
    const uptimeSec = Math.floor((Date.now() - this.startTime) / 1000);

    return {
      uptimeSeconds: uptimeSec,
      uptimeFormatted: `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m ${uptimeSec % 60}s`,
      totalRequests: this.totalRequests,
      statusBreakdown: Object.fromEntries(this.statusCodes),
      latency: {
        samples: this.latencies.length,
        p50_ms: this.getPercentile(50),
        p90_ms: this.getPercentile(90),
        p99_ms: this.getPercentile(99),
      },
      memory: {
        rss_mb: Number((mem.rss / 1024 / 1024).toFixed(2)),
        heapTotal_mb: Number((mem.heapTotal / 1024 / 1024).toFixed(2)),
        heapUsed_mb: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
      },
      process: {
        pid: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
      },
      timestamp: new Date().toISOString(),
    };
  }
}

export const metricsTracker = new MetricsTracker();

export function metricsMiddleware(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    metricsTracker.recordRequest(req.method, req.path, res.statusCode, duration);
  });
  next();
}
