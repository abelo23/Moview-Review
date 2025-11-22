
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getAllReviews, createReview, deleteReview } = require('../controllers/ReviewController');
const authMiddleware = require('../middleware/auth');

const reviewValidation = [
  body('content')
    .isLength({ min: 10 })
    .withMessage('Review content must be at least 10 characters long')
    .trim()
    .escape(),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('movieId')
    .isInt()
    .withMessage('Valid movie ID is required')
];


router.get('/', getAllReviews);

router.post('/', authMiddleware, reviewValidation, createReview);

router.delete('/:id', authMiddleware, deleteReview);

module.exports = router;