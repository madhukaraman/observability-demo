require('./tracing');
const express = require('express');
const axios = require('axios');
const client = require('prom-client');
const app = express();
const PORT = 3000;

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

// Health check
app.get('/health', (req, res) => {
    res.json({ service: 'service-a', status: 'healthy', timestamp: new Date().toISOString() });
});

// Root endpoint that calls other services
app.get('/api/users/:id', async (req, res) => {
    const userId = req.params.id;
    console.log(`Service A: Processing request for user ${userId}`);

    try {
        // Call Service B
        const userResponse = await axios.get(`http://localhost:3001/users/${userId}`);

        // Call Service C
        const ordersResponse = await axios.get(`http://localhost:3002/orders/${userId}`);

        const result = {
            user: userResponse.data,
            orders: ordersResponse.data,
            processedBy: 'service-a',
            timestamp: new Date().toISOString()
        };

        res.json(result);
    } catch (error) {
        console.error('Service A Error:', error.message);
        res.status(500).json({ error: 'Internal server error', service: 'service-a' });
    }
});

app.listen(PORT, () => {
    console.log(`Service A running on port ${PORT}`);
});
