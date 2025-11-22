const { Movie, Review, User } = require('../models');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');

const getMovies = async (req, res) => {
  try {
    const { search, genre, year, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
    
    // Build search conditions
    const whereConditions = {};
    
    // Search by title or description
    if (search) {
      whereConditions[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    // Filter by genre
    if (genre) {
      whereConditions.genre = { [Op.iLike]: `%${genre}%` };
    }
    
    // Filter by year
    if (year) {
      whereConditions.releaseYear = year;
    }

    // Validate sort parameters
    const validSortFields = ['title', 'releaseYear', 'createdAt', 'rating'];
    const validSortOrders = ['ASC', 'DESC'];
    
    const finalSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const finalSortOrder = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    let order = [[finalSortBy, finalSortOrder]];
    
    // Special handling for rating sort (needs aggregation)
    if (sortBy === 'rating') {
      order = [
        [Review, 'rating', finalSortOrder],
        ['createdAt', 'DESC']
      ];
    }

    const movies = await Movie.findAll({
      where: whereConditions,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username']
        },
        {
          model: Review,
          as: 'reviews',
          include: [{
            model: User,
            as: 'reviewer',
            attributes: ['id', 'username']
          }]
        }
      ],
      order: order
    });
    
    
    const moviesWithRatings = movies.map(movie => {
      const movieJSON = movie.toJSON();
      
      if (movieJSON.reviews && movieJSON.reviews.length > 0) {
        const totalRating = movieJSON.reviews.reduce((sum, review) => sum + review.rating, 0);
        movieJSON.averageRating = (totalRating / movieJSON.reviews.length).toFixed(1);
        movieJSON.reviewCount = movieJSON.reviews.length;
      } else {
        movieJSON.averageRating = null;
        movieJSON.reviewCount = 0;
      }
      
      return movieJSON;
    });

    res.json({
      movies: moviesWithRatings,
      total: moviesWithRatings.length,
      filters: {
        search: search || '',
        genre: genre || '',
        year: year || ''
      }
    });
  } catch (error) {
    console.error('Get Movies Error:', error);
    res.status(500).json({ message: 'Server error fetching movies' });
  }
};

const searchMovies = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ 
        message: 'Search query must be at least 2 characters long' 
      });
    }

    const movies = await Movie.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { genre: { [Op.iLike]: `%${q}%` } }
        ]
      },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username']
        },
        {
          model: Review,
          as: 'reviews',
          attributes: ['id', 'rating']
        }
      ],
      limit: parseInt(limit),
      order: [['title', 'ASC']]
    });

    const moviesWithRatings = movies.map(movie => {
      const movieJSON = movie.toJSON();
      
      if (movieJSON.reviews && movieJSON.reviews.length > 0) {
        const totalRating = movieJSON.reviews.reduce((sum, review) => sum + review.rating, 0);
        movieJSON.averageRating = (totalRating / movieJSON.reviews.length).toFixed(1);
      } else {
        movieJSON.averageRating = null;
      }
      
      return movieJSON;
    });

    res.json({
      results: moviesWithRatings,
      total: moviesWithRatings.length,
      query: q
    });
  } catch (error) {
    console.error('Search Movies Error:', error);
    res.status(500).json({ message: 'Server error searching movies' });
  }
};

const getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const movie = await Movie.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username']
        },
        {
          model: Review,
          as: 'reviews',
          include: [{
            model: User,
            as: 'reviewer',
            attributes: ['id', 'username']
          }]
        }
      ]
    });

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const movieJSON = movie.toJSON();
    
    if (movieJSON.reviews && movieJSON.reviews.length > 0) {
      const totalRating = movieJSON.reviews.reduce((sum, review) => sum + review.rating, 0);
      movieJSON.averageRating = (totalRating / movieJSON.reviews.length).toFixed(1);
      movieJSON.reviewCount = movieJSON.reviews.length;
    } else {
      movieJSON.averageRating = null;
      movieJSON.reviewCount = 0;
    }

    res.json(movieJSON);
  } catch (error) {
    console.error('Get Movie By ID Error:', error);
    res.status(500).json({ message: 'Server error fetching movie' });
  }
};

const createMovie = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, releaseYear, imageUrl, imageAlt, description, genre } = req.body;
    
    const movie = await Movie.create({
      title,
      releaseYear,
      imageUrl,
      imageAlt: imageAlt || `${title} movie poster`,
      description,
      genre,
      userId: req.user.id
    });

    const movieWithCreator = await Movie.findByPk(movie.id, {
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username']
      }]
    });

    res.status(201).json(movieWithCreator);
  } catch (error) {
    console.error('Create Movie Error:', error);
    res.status(500).json({ message: 'Server error creating movie' });
  }
};

const getGenres = async (req, res) => {
  try {
    const genres = await Movie.findAll({
      attributes: ['genre'],
      where: {
        genre: {
          [Op.not]: null
        }
      },
      group: ['genre'],
      raw: true
    });

    const genreList = genres.map(g => g.genre).filter(Boolean);
    
    res.json({ genres: genreList });
  } catch (error) {
    console.error('Get Genres Error:', error);
    res.status(500).json({ message: 'Server error fetching genres' });
  }
};

module.exports = {
  getMovies,
  searchMovies,
  getMovieById,
  createMovie,
  getGenres
};