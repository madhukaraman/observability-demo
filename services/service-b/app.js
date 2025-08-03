require('./tracing');
const express = require('express');
const client = require('prom-client');
const app = express();
const PORT = 3001;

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

// Mock user data
const users = {
    1: { id: 1, name: 'John Doe', email: 'john@example.com' },
    2: { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
    3: { id: 3, name: 'Bob Johnson', email: 'bob@example.com' }
};

app.get('/health', (req, res) => {
    res.json({ service: 'service-b', status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    console.log(`Service B: Fetching user ${userId}`);

    // Simulate some processing time
    setTimeout(() => {
        const user = users[userId];
        if (user) {
            res.json({ ...user, fetchedBy: 'service-b', timestamp: new Date().toISOString() });
        } else {
            res.status(404).json({ error: 'User not found', service: 'service-b' });
        }
    }, Math.random() * 100); // Random delay 0-100ms
});

app.listen(PORT, () => {
    console.log(`Service B running on port ${PORT}`);
});
