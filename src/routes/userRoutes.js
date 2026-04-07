import { Router } from 'express';
import { UserModel } from '../models/usermodel.js';
import { BookingModel } from '../models/bookingmodel.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken'


export const userRouter = Router();

userRouter.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await UserModel.findOne({ username });
        if (!user ) {
            return res.status(400).send({ message: 'Invalid username or password' });
        }

        const pwdCorrect = await bcrypt.compare(password.trim(), user.password);
        
        if (!pwdCorrect) {
            return res.status(400).send({ message: 'Invalid username or password' })
        }

        const userId = user?._id?.toString();
 
        const token = jwt.sign(
            { username, userId, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )
        res.send({ token});

    } catch (err) {
        console.log('Login error', err)
        res.status(500).send('Server error during login');
    }

});


userRouter.post('/register', async(req, res) => {
    
    const { username, password } = req.body;

    const trimmedPwd = password?.trim();



    if (!username || !password) {
        return res.status(400).send({ message: 'Username and Password are required' });

    }

   if (!password || password.length < 10) {
          return res.status(400).send({message:'Password must be least 10 character long'})
    }

    if (!/[a.AZ-Z]/.test(trimmedPwd)) {
        return res.status(400).send({message:'Passwor must contain at least one latter'})
    }

    if (!/\d/.test(trimmedPwd)) {
        return res.status(400).send({message:'Password must contain at least one number'})
    }
    try {
        
        const user = await UserModel.findOne({ username });

        if (user) {
            res.status(400).send({ message: 'Usernaem already exists' });


        }
     
        const hashedPwd = await bcrypt.hash(trimmedPwd, 14);

        await UserModel.create({ username, password: hashedPwd });
        return res.status(201).send('User created successfully');

    } catch (err) {
        console.log('Error registering user!', err);
        
        return res.status(500).send({ message: 'Something went wrong! Please try again later' });
    
    }
})

// GET /users – admin ser alla användare med deras bokningar
userRouter.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await UserModel.find({}, '-password');
        const usersWithBookings = await Promise.all(
            users.map(async (user) => {
                const bookings = await BookingModel.find({ userId: user._id }).populate('roomId', 'name type');
                return { ...user.toObject(), bookings };
            })
        );
        res.json(usersWithBookings);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /users/:id – admin tar bort användare
userRouter.delete('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const user = await UserModel.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        await BookingModel.deleteMany({ userId: req.params.id });
        res.json({ message: 'User and their bookings deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /users/:id – admin uppdaterar användare (username och/eller role)
userRouter.put('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
    const { username, role } = req.body;
    const allowed = {};
    if (username) allowed.username = username;
    if (role && ['User', 'Admin'].includes(role)) allowed.role = role;

    try {
        const user = await UserModel.findByIdAndUpdate(req.params.id, allowed, { new: true, select: '-password' });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});