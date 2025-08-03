const express = require('express');
const axios = require('axios');
const app = express();
const PORT = 3000;

app.use(express.json());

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
        const userResponse = await axios.get(`http://localhost:8181/users/${userId}`);

        // Call Service C
        const ordersResponse = await axios.get(`http://localhost:8182/orders/${userId}`);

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
