
import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
    const autHeader = req.headers.authorization;

    if (!autHeader) {
        return res.status(401).json({ message: 'No token' });
    }

    const token = autHeader?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'Missing token' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        req.username = decoded.username;
        req.role = decoded.role;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Invalid token' });
    }
}