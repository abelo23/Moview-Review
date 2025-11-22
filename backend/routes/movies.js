const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { 
  getMovies, 
  searchMovies, 
  getMovieById, 
  createMovie, 
  getGenres 
} = require('../controllers/movieController');
const authMiddleware = require('../middleware/auth');

const movieValidation = [
  body('title')
    .isLength({ min: 1 })
    .withMessage('Title is required')
    .trim()
    .escape(),
  body('releaseYear')
    .optional()
    .isInt({ min: 1888, max: new Date().getFullYear() + 5 })
    .withMessage('Please enter a valid release year'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('Please enter a valid image URL'),
  body('description')
    .optional()
    .trim()
    .escape(),
  body('genre')
    .optional()
    .trim()
    .escape()
];

router.get('/', getMovies);

router.get('/search', searchMovies);

router.get('/genres', getGenres);

router.get('/:id', getMovieById);

router.post('/', authMiddleware, movieValidation, createMovie);

module.exports = router;