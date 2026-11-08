/**
 * Liréa Books — Realtime Event Streaming & Live Synchronization
 * Implements high-efficiency Server-Sent Events (SSE) for instant cross-device Whispersync,
 * live book reader presence count, and instant notification broadcast.
 */

class RealtimeStreamManager {
  constructor() {
    this.clients = new Set(); // Set of { id, res, bookId, userId }
    this.heartbeat = setInterval(() => this.sendHeartbeat(), 25000);
    if (this.heartbeat.unref) this.heartbeat.unref();
  }

  /**
   * Registers a client SSE connection
   */
  handleConnection(req, res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.flushHeaders?.();

    const clientId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const bookId = req.query.bookId || null;
    const userId = req.query.userId || null;

    const client = { id: clientId, res, bookId, userId };
    this.clients.add(client);

    // Initial handshake
    this.sendToClient(client, 'connected', {
      clientId,
      activeReaders: this.clients.size,
      connectedAt: new Date().toISOString(),
    });

    // Notify others of updated reader count
    this.broadcast('presence_update', {
      totalActiveReaders: this.clients.size,
      bookId,
    });

    req.on('close', () => {
      this.clients.delete(client);
      this.broadcast('presence_update', {
        totalActiveReaders: this.clients.size,
        bookId,
      });
    });
  }

  sendToClient(client, event, data) {
    try {
      client.res.write(`event: ${event}\n`);
      client.res.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch (_) {
      this.clients.delete(client);
    }
  }

  /**
   * Broadcasts an event to all connected clients or filtered by bookId
   */
  broadcast(event, data, filterFn = null) {
    for (const client of this.clients) {
      if (!filterFn || filterFn(client)) {
        this.sendToClient(client, event, data);
      }
    }
  }

  /**
   * Syncs reading progress across other devices for the same user
   */
  syncProgressAcrossUserDevices(userId, bookId, progressData) {
    this.broadcast('whispersync_update', {
      userId,
      bookId,
      progress: progressData,
      syncedAt: new Date().toISOString(),
    }, (client) => client.userId === userId);
  }

  sendHeartbeat() {
    for (const client of this.clients) {
      try {
        client.res.write(': heartbeat\n\n');
      } catch (_) {
        this.clients.delete(client);
      }
    }
  }

  getMetrics() {
    return {
      connectedClients: this.clients.size,
    };
  }
}

export const realtimeManager = new RealtimeStreamManager();
