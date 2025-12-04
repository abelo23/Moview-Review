
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {login,register,getMe} = require('../controllers/authController');
const authMiddleware= require('../middleware/auth');

const loginValidation = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
];
const registerValidation = [
  body('username').notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
];
router.post(
  '/login',
  loginValidation,
  login
);
router.post(
  '/register',
  registerValidation,
  register
);

router.get('/me', authMiddleware,getMe);

module.exports = router;