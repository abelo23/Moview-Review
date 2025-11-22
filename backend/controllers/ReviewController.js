const { Review, User, Movie } = require('../models');
const { validationResult } = require('express-validator');

const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'username']
        },
        {
          model: Movie,
          as: 'movieReviewed',
          attributes: ['id', 'title']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.status(200).json(reviews);
  } catch (error) {
    console.error('Get Reviews Error:', error);
    res.status(500).json({ message: 'Error fetching reviews' });
  }
};

const createReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, rating, movieId } = req.body;

    // Check if movie exists
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const review = await Review.create({
      content,
      rating,
      userId: req.user.id,
      movieId
    });

    const reviewWithDetails = await Review.findByPk(review.id, {
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'username']
        },
        {
          model: Movie,
          as: 'movieReviewed',
          attributes: ['id', 'title']
        }
      ]
    });

    res.status(201).json(reviewWithDetails);
  } catch (error) {
    console.error('Create Review Error:', error);
    res.status(500).json({ message: 'Error creating review' });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findByPk(id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review or is admin
    if (review.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    await review.destroy();
    res.status(204).send();
  } catch (error) {
    console.error('Delete Review Error:', error);
    res.status(500).json({ message: 'Error deleting review' });
  }
};

module.exports = {
  getAllReviews,
  createReview,
  deleteReview
};