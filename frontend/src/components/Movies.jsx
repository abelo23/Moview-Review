import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Movie from './Movie';
import { useNavigate } from 'react-router-dom'; 

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newMovie, setNewMovie] = useState({ title: '', releaseYear: '' });
  const [showMovieForm, setShowMovieForm] = useState(false);
  const navigate = useNavigate(); 

  const getToken = () => {
    return localStorage.getItem('token');
  };

  const isAuthenticated = () => {
    return !!getToken();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    alert('Logged out successfully!');
    navigate('/login'); 
  };

  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = getToken();
        console.log('🔄 Axios Interceptor - Adding token to request:', {
          url: config.url,
          hasToken: !!token,
          method: config.method
        });
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('✅ Token added to headers');
        } else {
          console.log('❌ No token available to add');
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
  }, []);

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/movies`);
      console.log('API Response:', response.data);
      setMovies(response.data.movies || response.data); 
    } catch (error) {
      console.error('Error fetching movies:', error);
      setError('Failed to fetch movies. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
      alert('Please login to add a movie');
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:5000/api/movies`,
        newMovie
      );

      console.log('Movie created:', response.data);
      
      setMovies(prevMovies => [response.data, ...prevMovies]);
      
      
      setNewMovie({ title: '', releaseYear: '' });
      setShowMovieForm(false);
      
      alert('Movie added successfully!');
    } catch (error) {
      console.error('Error creating movie:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
        navigate('/login'); 
      } else {
        alert('Failed to create movie. Please try again.');
      }
    }
  };

  const handleAddReview = async (movieId, reviewData) => {
    if (!isAuthenticated()) {
      alert('Please login to add a review');
      return;
    }

    try {
      const token = getToken();
      console.log('🔐 CURRENT TOKEN:', token);
      console.log('📝 Review Data:', reviewData);
      console.log('🎬 Movie ID:', movieId);
      console.log('📦 Full payload to be sent:', {
        ...reviewData,
        movieId: movieId
      });

      const response = await axios.post(
        'http://localhost:5000/api/reviews',
        {
          ...reviewData,
          movieId: movieId
        }
      );

      console.log('✅ Review created:', response.data);
      
      fetchMovies();
      
      alert('Review added successfully!');
      return response.data;
    } catch (error) {
      console.error('❌ Error creating review:', error);
      
      
      if (error.response?.status === 400) {
        console.log('🔍 400 Bad Request Details:', {
          validationErrors: error.response.data?.errors,
          message: error.response.data?.message,
          fullResponse: error.response.data
        });
        
        
        if (error.response.data?.errors) {
          const errorMessages = error.response.data.errors.map(err => err.msg).join(', ');
          alert(`Validation errors: ${errorMessages}`);
        } else if (error.response.data?.message) {
          alert(`Error: ${error.response.data.message}`);
        } else {
          alert('Please check your review data and try again.');
        }
      } else if (error.response?.status === 401) {
        console.log('🔐 401 Details:', error.response.data);
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
        navigate('/login'); 
      } else {
        alert('Failed to add review. Please try again.');
      }
      throw error;
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg">Loading movies...</div>
    </div>;
  }

  if (error) {
    return <div className="text-red-500 text-center p-4">{error}</div>;
  }

  if (!Array.isArray(movies) || movies.length === 0) {
    return (
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Movies List</h2>
          <div className="flex gap-2">
            {isAuthenticated() && (
              <button
                onClick={() => setShowMovieForm(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Add Movie
              </button>
            )}
            {isAuthenticated() && (
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Logout
              </button>
            )}
          </div>
        </div>
        
        {showMovieForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
              <h3 className="text-xl font-semibold mb-4">Add New Movie</h3>
              <form onSubmit={handleCreateMovie}>
                <input
                  type="text"
                  placeholder="Movie Title"
                  value={newMovie.title}
                  onChange={(e) => setNewMovie({...newMovie, title: e.target.value})}
                  className="w-full p-2 border rounded mb-3"
                  required
                />
                <input
                  type="number"
                  placeholder="Release Year"
                  value={newMovie.releaseYear}
                  onChange={(e) => setNewMovie({...newMovie, releaseYear: e.target.value})}
                  className="w-full p-2 border rounded mb-3"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                  >
                    Add Movie
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMovieForm(false)}
                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        
        <div className="text-center text-gray-500">
          No movies found. {isAuthenticated() && 'Be the first to add a movie!'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Movies List</h2>
        <div className="flex gap-2">
          {isAuthenticated() && (
            <button
              onClick={() => setShowMovieForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Add Movie
            </button>
          )}
          {isAuthenticated() && (
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Logout
            </button>
          )}
        </div>
      </div>

      {showMovieForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Add New Movie</h3>
            <form onSubmit={handleCreateMovie}>
              <input
                type="text"
                placeholder="Movie Title"
                value={newMovie.title}
                onChange={(e) => setNewMovie({...newMovie, title: e.target.value})}
                className="w-full p-2 border rounded mb-3"
                required
              />
              <input
                type="number"
                placeholder="Release Year"
                value={newMovie.releaseYear}
                onChange={(e) => setNewMovie({...newMovie, releaseYear: e.target.value})}
                className="w-full p-2 border rounded mb-3"
                min="1888"
                max={new Date().getFullYear() + 5}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                >
                  Add Movie
                </button>
                <button
                  type="button"
                  onClick={() => setShowMovieForm(false)}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
    </div>
  );
};

export default Movies;