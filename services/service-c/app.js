require('./tracing');
const express = require('express');
const client = require('prom-client');
const app = express();
const PORT = 3002;

// Create Prometheus registry and metrics
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status'],
  registers: [register]
});

const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [register]
});

app.use(express.json());

// Metrics middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    httpRequestDuration.observe({ method: req.method, route, status: res.statusCode }, duration);
    httpRequestTotal.inc({ method: req.method, route, status: res.statusCode });
  });
  next();
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  const metrics = await register.metrics();
  res.end(metrics);
});

// Mock order data
const orders = {
    1: [
        { id: 101, item: 'Laptop', amount: 999.99 },
        { id: 102, item: 'Mouse', amount: 29.99 }
    ],
    2: [
        { id: 201, item: 'Phone', amount: 599.99 }
    ],
    3: [
        { id: 301, item: 'Keyboard', amount: 79.99 },
        { id: 302, item: 'Monitor', amount: 299.99 },
        { id: 303, item: 'Desk', amount: 199.99 }
    ]
};

app.get('/health', (req, res) => {
    res.json({ service: 'service-c', status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/orders/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    console.log(`Service C: Fetching orders for user ${userId}`);

    // Simulate some processing time
    setTimeout(() => {
        const userOrders = orders[userId] || [];
        res.json({
            orders: userOrders,
            total: userOrders.reduce((sum, order) => sum + order.amount, 0),
            fetchedBy: 'service-c',
            timestamp: new Date().toISOString()
        });
    }, Math.random() * 150); // Random delay 0-150ms
});

app.listen(PORT, () => {
    console.log(`Service C running on port ${PORT}`);
});
