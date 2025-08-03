const express = require('express');
const app = express();
const PORT = 3001;

app.use(express.json());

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
