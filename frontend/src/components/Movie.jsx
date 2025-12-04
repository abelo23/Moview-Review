import React, { useState, useCallback } from 'react';
import axios from 'axios';

const Movie = ({ movie, onAddReview, isAuthenticated }) => {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ 
    rating: 5, 
    content: '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReviewSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to add a review');
      return;
    }

    if (!reviewData.content.trim()) {
      alert('Please enter a comment');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddReview(movie.id, reviewData);
      setReviewData({ rating: 5, content: '' });
      setShowReviewForm(false);
    } catch (err) {
      // Error already handled in parent
    } finally {
      setIsSubmitting(false);
    }
  }, [movie.id, reviewData, onAddReview, isAuthenticated]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setReviewData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  }, []);

  const calculateAverageRating = () => {
    if (!movie.reviews || movie.reviews.length === 0) return 0;
    const sum = movie.reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / movie.reviews.length).toFixed(1);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Movie Header */}
      <div className="p-4">
        <h3 className="text-xl font-semibold mb-2">{movie.title}</h3>
        {movie.releaseYear && (
          <p className="text-gray-600 mb-3">Released: {movie.releaseYear}</p>
        )}
        
        {/* Rating Display */}
        <div className="flex items-center mb-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-5 h-5 ${
                  i < Math.floor(calculateAverageRating())
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="ml-2 text-gray-600">
              {calculateAverageRating()} ({movie.reviews?.length || 0} reviews)
            </span>
          </div>
        </div>
        
        {/* Add Review Button */}
        {isAuthenticated && (
          <button
            onClick={() => setShowReviewForm(true)}
            className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors mb-4"
          >
            Add Review
          </button>
        )}
      </div>

      {/* Reviews Section */}
      {movie.reviews && movie.reviews.length > 0 && (
        <div className="border-t px-4 py-3">
          <h4 className="font-medium mb-2">Recent Reviews:</h4>
          <div className="space-y-3 max-h-40 overflow-y-auto">
            {movie.reviews.slice(0, 3).map((review) => (
              <div key={review.id} className="border-b pb-2 last:border-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{review.user?.username || 'Anonymous'}</p>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                      <span className="ml-1 text-sm text-gray-600">{review.rating}/5</span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700 mt-1 text-sm">{review.content}</p>
              </div>
            ))}
            {movie.reviews.length > 3 && (
              <p className="text-center text-sm text-gray-500">
                + {movie.reviews.length - 3} more reviews
              </p>
            )}
          </div>
        </div>
      )}

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Add Review for {movie.title}</h3>
              <button
                onClick={() => setShowReviewForm(false)}
                className="text-gray-500 hover:text-gray-700"
                disabled={isSubmitting}
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleReviewSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Rating</label>
                <select
                  name="rating"
                  value={reviewData.rating}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isSubmitting}
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'star' : 'stars'}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Comment</label>
                <textarea
                  name="content"
                  value={reviewData.content}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Share your thoughts about this movie..."
                  disabled={isSubmitting}
                  required
                />
              </div>
              
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors disabled:bg-gray-400"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Movie;