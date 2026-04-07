import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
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

(async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const port = process.env.PORT || 3000;
        console.log('Connected to DB');
        httpServer.listen(port, '0.0.0.0', () => {
            console.log(`Server running on http://0.0.0.0:${port}`);
        });
    } catch (err) {
        console.log('Failed to start server!', err);
    }
})();
