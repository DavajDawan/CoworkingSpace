import { Router } from 'express';
import { BookingModel } from '../models/bookingmodel.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

export const bookingRouter = Router();

// POST /bookings – skapa bokning
bookingRouter.post('/bookings', authMiddleware, async (req, res) => {
    const { roomId, startTime, endTime } = req.body;

    if (!roomId || !startTime || !endTime) {
        return res.status(400).json({ message: 'roomId, startTime and endTime are required' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
        return res.status(400).json({ message: 'startTime must be before endTime' });
    }

    try {
        // Kolla om rummet är ledigt
        const conflict = await BookingModel.findOne({
            roomId,
            $or: [
                { startTime: { $lt: end }, endTime: { $gt: start } }
            ]
        });

        if (conflict) {
            return res.status(409).json({ message: 'Room is already booked for this time' });
        }

        const booking = await BookingModel.create({
            roomId,
            userId: req.userId,
            startTime: start,
            endTime: end
        });

        // Skicka realtidsnotifiering
        const io = req.app.get('io');
        if (io) {
            io.emit('bookingCreated', { booking, userId: req.userId });
        }

        res.status(201).json(booking);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /bookings – user ser sina, admin ser alla
bookingRouter.get('/bookings', authMiddleware, async (req, res) => {
    try {
        const filter = req.role === 'Admin' ? {} : { userId: req.userId };
        const bookings = await BookingModel.find(filter).populate('roomId', 'name type').populate('userId', 'username');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /bookings/:id – uppdatera bokning (skapare eller admin)
bookingRouter.put('/bookings/:id', authMiddleware, async (req, res) => {
    try {
        const booking = await BookingModel.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (req.role !== 'Admin' && booking.userId.toString() !== req.userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const { startTime, endTime } = req.body;
        if (startTime && endTime && new Date(startTime) >= new Date(endTime)) {
            return res.status(400).json({ message: 'startTime must be before endTime' });
        }

        const updated = await BookingModel.findByIdAndUpdate(req.params.id, req.body, { new: true });

        const io = req.app.get('io');
        if (io) {
            io.emit('bookingUpdated', { booking: updated, userId: req.userId });
        }

        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /bookings/:id – ta bort bokning (skapare eller admin)
bookingRouter.delete('/bookings/:id', authMiddleware, async (req, res) => {
    try {
        const booking = await BookingModel.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (req.role !== 'Admin' && booking.userId.toString() !== req.userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await BookingModel.findByIdAndDelete(req.params.id);

        const io = req.app.get('io');
        if (io) {
            io.emit('bookingDeleted', { bookingId: req.params.id, userId: req.userId });
        }

        res.json({ message: 'Booking deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});
