import React, { useState } from 'react';
import axios from 'axios';

const TMDB_API_KEY = '28b9a677710225b9c3a4236e40061a08'; 
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w200';

const Review = () => {
    const [newReviewText, setNewReviewText] = useState('');
    const [error, setError] = useState('');
    const [submissionStatus, setSubmissionStatus] = useState(''); 

    const [movieQuery, setMovieQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedMovie, setSelectedMovie] = useState(null); 

    
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    const handleLogout = () => {
       
        console.log('Logging out and redirecting...');
        
        localStorage.removeItem('authToken'); 
        
        
        window.location.href = '/login'; 
    };

    const searchMovies = async () => {
        if (!movieQuery.trim()) {
            setSearchResults([]);
            return;
        }
        
        setSearchResults([]);
        setError('');

        const searchUrl = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(movieQuery)}`;
        
        try {
            const response = await axios.get(searchUrl);
            const filteredResults = response.data.results
                .filter(movie => movie.poster_path)
                .slice(0, 10); 
                
            setSearchResults(filteredResults);

            if (filteredResults.length === 0) {
                setError('No movies found for your search query.');
            }

        } catch (error) {
            console.error('Error searching movies:', error);
            setError('Failed to search for movies. Check your API key or network connection.');
        }
    };

    const handleSelectMovie = (movie) => {
        setSelectedMovie({
            title: movie.title,
            imagePath: movie.poster_path, 
            id: movie.id
        });
        setSearchResults([]); 
        setMovieQuery(movie.title); 
        setError('');
    };

    const handleClearSelection = () => {
        setSelectedMovie(null);
        setMovieQuery('');
        setNewReviewText('');
        setSearchResults([]);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); 
        setSubmissionStatus('');

        if (!selectedMovie) {
            setError('Please select a movie before submitting.');
            return;
        }
        if (!newReviewText.trim()) {
            setError('Please write your review text.');
            return;
        }

        try {
            const reviewData = {
                title: selectedMovie.title,
                text: newReviewText,
                imagePath: selectedMovie.imagePath,
            };

            await axios.post(`${API_URL}/api/reviews`, reviewData);
            
            setSubmissionStatus(`✅ Success! Your review for "${selectedMovie.title}" has been submitted.`);
            
            setNewReviewText(''); 
            setSelectedMovie(null);
            setMovieQuery('');
            
        } catch (error) {
            console.error('Error submitting review:', error);
            setError('There was an error submitting your review. Please check your network and API endpoint.');
        }
    };

    return (
        
        <div className="min-h-screen bg-gray-100 p-4">
            
            
            <div className="flex justify-between items-center max-w-6xl mx-auto mb-8 py-2">
                
                
                <h2 className="text-4xl font-extrabold text-gray-900 text-left flex-grow">
                    ✍️ Movie Review Submission
                </h2>
                
                
                <button
                    onClick={handleLogout}
                    className="py-2 px-6 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-150 shadow-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                    Logout
                </button>
            </div>

            
            <div className="max-w-6xl mx-auto p-8 bg-white rounded-xl shadow-2xl">
            
                
                {error && <div className="text-red-600 p-3 mb-4 bg-red-100 border border-red-400 rounded-md font-medium">{error}</div>}
                {submissionStatus && <div className="text-green-600 p-3 mb-4 bg-green-100 border border-green-400 rounded-md font-medium">{submissionStatus}</div>}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    
                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-blue-800 border-b pb-2">1. Select a Movie</h3>

                        <div className="flex space-x-2 mb-3">
                            <input
                                type="text"
                                value={movieQuery}
                                onChange={(e) => setMovieQuery(e.target.value)}
                                className="grow border border-gray-300 rounded-md p-3 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Search for a movie title..."
                                required
                            />
                            <button 
                                type="button" 
                                onClick={searchMovies}
                                className="py-3 px-6 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium transition duration-150"
                            >
                                Search
                            </button>
                        </div>
                        
                        {searchResults.length > 0 && (
                            <div className="max-h-80 overflow-y-auto border border-gray-300 rounded-md mb-4 bg-white shadow-lg">
                                {searchResults.map((movie) => (
                                    <div 
                                        key={movie.id} 
                                        onClick={() => handleSelectMovie(movie)}
                                        className="p-3 flex items-center space-x-3 cursor-pointer hover:bg-gray-100 border-b last:border-b-0 transition duration-150"
                                    >
                                        {movie.poster_path && (
                                            <img 
                                                src={`${TMDB_IMAGE_BASE_URL}${movie.poster_path}`} 
                                                alt={movie.title} 
                                                className="w-12 h-18 rounded object-cover shadow-sm" 
                                            />
                                        )}
                                        <p className="font-medium text-gray-800">
                                            {movie.title} ({new Date(movie.release_date).getFullYear() || 'N/A'})
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {selectedMovie && (
                            <div className="mb-4 p-4 border border-green-400 bg-green-50 rounded-md flex items-center justify-between space-x-4 shadow-inner">
                                <div className="flex items-center space-x-4">
                                    <img src={`${TMDB_IMAGE_BASE_URL}${selectedMovie.imagePath}`} alt={selectedMovie.title} className="w-16 h-24 rounded object-cover shadow-md" />
                                    <div>
                                        <p className="font-semibold text-green-700">Selected Movie:</p>
                                        <span className="text-green-800 text-lg font-bold">{selectedMovie.title}</span>
                                    </div>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={handleClearSelection}
                                    className="text-red-500 hover:text-red-700 text-sm font-semibold p-1 rounded-full hover:bg-white"
                                >
                                    Change
                                </button>
                            </div>
                        )}
                    </div>

                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-blue-800 border-b pb-2">2. Write Your Review</h3>
                        <textarea
                            value={newReviewText}
                            onChange={(e) => setNewReviewText(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md p-4 resize-y h-64 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                            placeholder="Share your thoughts on the movie: plot, acting, visuals, and overall rating..."
                            required
                            disabled={!selectedMovie}
                        />

                        <button
                            type="submit"
                            className={`w-full mt-6 py-4 px-4 text-white font-extrabold text-lg rounded-lg transition duration-150 shadow-lg 
                                ${selectedMovie ? 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500' : 'bg-gray-400 cursor-not-allowed'}`}
                            disabled={!selectedMovie}
                        >
                            Submit Review
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Review;