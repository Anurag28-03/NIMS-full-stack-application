import jwt from 'jsonwebtoken';
import User from '../models/users.js';

export default async function isAdminOrSuperAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'No token provided' });
    const token = authHeader.split(' ')[1];
    let decoded;
    try { decoded = jwt.verify(token, process.env.JWT_SECRET); } catch (e) { return res.status(401).json({ message: 'Invalid token' }); }
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Invalid token' });
    if (user.role !== 'Admin' && user.role !== 'SuperAdmin') return res.status(403).json({ message: 'Forbidden: Admin or SuperAdmin only' });
    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}
