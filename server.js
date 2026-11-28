const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const apiRoutes = require('./src/routes/api');

const app = express();
const PORT = process.env.PORT || 7080;
const allowedOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

// Middlewares
app.use(cors({
    origin: (requestOrigin, callback) => {
        if (allowedOrigins.length === 0 || !requestOrigin || allowedOrigins.includes(requestOrigin)) {
            return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
    },
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Mount API
app.use('/api/v1', apiRoutes);

// Fallback to index.html for SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
});

// Process Crash Protection (Prevents Node from dying on unhandled async errors)
process.on('uncaughtException', (err) => {
    console.error('💥 Uncaught Exception caught:', err.message, err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('⚠️ Unhandled Promise Rejection at:', promise, 'reason:', reason);
});

// Start Server
app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🕌 Bangladesh Mosque Map & API Service`);
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Web UI: http://localhost:${PORT}`);
    console.log(`📡 API Endpoints: http://localhost:${PORT}/api/v1/health`);
    console.log('====================================================');
});
