import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient } from 'redis';
import { userRouter } from './src/routes/userRoutes.js';
import { roomRouter } from './src/routes/roomRoutes.js';
import { bookingRouter } from './src/routes/bookingRoutes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: '*' }
});

app.set('io', io);

app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use('/', userRouter);
app.use('/', roomRouter);
app.use('/', bookingRouter);

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// Redis klient
const redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
redisClient.on('error', (err) => console.warn('Redis error (continuing without cache):', err.message));
redisClient.connect().catch((err) => console.warn('Redis not available:', err.message));
export { redisClient };

(async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const port = process.env.PORT || 8000;
        console.log('Connected to DB');
        httpServer.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    } catch (err) {
        console.log('Failed to start server!', err);
    }
})();
