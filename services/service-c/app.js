const express = require('express');
const app = express();
const PORT = 3002;

app.use(express.json());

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
