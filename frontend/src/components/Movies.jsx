import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import Movie from './Movie'; // Individual movie component
import { API_URL } from '../../utils/constants';

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newMovie, setNewMovie] = useState({ title: '', releaseYear: '' });
  const [showMovieForm, setShowMovieForm] = useState(false);
  
  // Prevent multiple fetches
  const isFetching = useRef(false);

  const getToken = useCallback(() => {
    return localStorage.getItem('token');
  }, []);

  const isAuthenticated = useCallback(() => {
    return !!getToken();
  }, [getToken]);

  // Setup axios interceptor ONCE
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(interceptor);
    };
  }, [getToken]);

  // Fetch movies - memoized
  const fetchMovies = useCallback(async () => {
    if (isFetching.current) return;
    
    isFetching.current = true;
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/movies`);
      setMovies(response.data.movies || response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching movies:', err);
      setError('Failed to fetch movies. Please try again later.');
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  }, []);

  // Initial fetch - runs once
  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleCreateMovie = useCallback(async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
      alert('Please login to add a movie');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/movies`, newMovie);
      
      // Optimistic update
      setMovies(prev => [response.data, ...prev]);
      setNewMovie({ title: '', releaseYear: '' });
      setShowMovieForm(false);
      alert('Movie added successfully!');
    } catch (err) {
      console.error('Error creating movie:', err);
      if (err.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
      } else {
        alert('Failed to create movie. Please try again.');
      }
    }
  }, [newMovie, isAuthenticated]);

  const handleAddReview = useCallback(async (movieId, reviewData) => {
    if (!isAuthenticated()) {
      alert('Please login to add a review');
      return;
    }

    try {
      await axios.post(`${API_URL}/reviews`, {
        ...reviewData,
        movieId: movieId
      });

      // Refresh movies to show new review
      await fetchMovies();
      alert('Review added successfully!');
    } catch (err) {
      console.error('Error creating review:', err);
      
      if (err.response?.status === 400) {
        if (err.response.data?.errors) {
          const errorMessages = err.response.data.errors.map(err => err.msg).join(', ');
          alert(`Validation errors: ${errorMessages}`);
        } else if (err.response.data?.message) {
          alert(`Error: ${err.response.data.message}`);
        }
      } else if (err.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
      } else {
        alert('Failed to add review. Please try again.');
      }
    }
  }, [isAuthenticated, fetchMovies]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setNewMovie(prev => ({
      ...prev,
      [name]: name === 'releaseYear' ? parseInt(value) || '' : value
    }));
  }, []);

  if (loading && movies.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading movies...</div>
      </div>
    );
  }

  if (error && movies.length === 0) {
    return (
      <div className="p-4">
        <div className="text-red-500 text-center p-4">{error}</div>
        <button
          onClick={fetchMovies}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mx-auto block"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Movies List</h2>
        {isAuthenticated() && (
          <button
            onClick={() => setShowMovieForm(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Add Movie
          </button>
        )}
      </div>

      {/* Add Movie Modal */}
      {showMovieForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Add New Movie</h3>
              <button
                onClick={() => setShowMovieForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateMovie}>
              <div className="mb-4">
                <input
                  type="text"
                  name="title"
                  placeholder="Movie Title"
                  value={newMovie.title}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div className="mb-6">
                <input
                  type="number"
                  name="releaseYear"
                  placeholder="Release Year"
                  value={newMovie.releaseYear}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1888"
                  max={new Date().getFullYear() + 5}
                />
              </div>
              
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
                >
                  Add Movie
                </button>
                <button
                  type="button"
                  onClick={() => setShowMovieForm(false)}
                  className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movies Grid */}
      {movies.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p className="mb-4">No movies found.</p>
          {isAuthenticated() && (
            <button
              onClick={() => setShowMovieForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Be the first to add a movie!
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {movies.map((movie) => (
            <Movie 
              key={movie.id} 
              movie={movie} 
              onAddReview={handleAddReview}
              isAuthenticated={isAuthenticated()}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Movies;