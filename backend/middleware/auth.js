const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_key';

const authMiddleware = async (req, res, next) => {
 
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  console.log('🔐 Auth Middleware - Token received:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN');

  if (!token) {
    console.log('❌ No token provided');
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    console.log('🔍 Verifying token...');
    const verified = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token verified, user ID:', verified.user.id);
    
    const user = await User.findByPk(verified.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      console.log('❌ User not found in database');
      return res.status(401).json({ message: 'User not found. Token invalid.' });
    }

    req.user = user;
    console.log('✅ User authenticated:', user.id, user.username);
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired.' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token.' });
    }
    
    res.status(500).json({ message: 'Server error during authentication.' });
  }
};

module.exports = authMiddleware;