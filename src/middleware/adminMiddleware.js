

export const adminMiddleware = (req, res, next) => {
    if (req.role !== 'Admin') {
        return res.status(403).json({ message: 'Admin only' });
    }
    next();
}