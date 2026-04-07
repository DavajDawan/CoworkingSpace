import { Router } from 'express';
import { RoomModel } from '../models/roommodel.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

export const roomRouter = Router();

// GET /rooms – alla kan hämta rum (inloggad)
roomRouter.get('/rooms', authMiddleware, async (req, res) => {
    try {
        const rooms = await RoomModel.find();
        res.json(rooms);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /rooms – endast admin
roomRouter.post('/rooms', authMiddleware, adminMiddleware, async (req, res) => {
    const { name, capacity, type } = req.body;
    if (!name || !capacity || !type) {
        return res.status(400).json({ message: 'name, capacity and type are required' });
    }
    try {
        const room = await RoomModel.create({ name, capacity, type });
        res.status(201).json(room);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /rooms/:id – endast admin
roomRouter.put('/rooms/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const room = await RoomModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!room) return res.status(404).json({ message: 'Room not found' });
        res.json(room);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /rooms/:id – endast admin
roomRouter.delete('/rooms/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const room = await RoomModel.findByIdAndDelete(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });
        res.json({ message: 'Room deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});
