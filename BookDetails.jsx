import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Heart, ShoppingBag, ArrowLeft, Edit } from 'lucide-react';

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, fetchProfile } = useContext(AuthContext);
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [buyMessage, setBuyMessage] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:5000/api/books/${id}`)
      .then(res => setBook(res.data))
      .catch(err => setError('Failed to fetch book details.'))
      .finally(() => setLoading(false));
  }, [id]);

  const isWishlisted = user?.wishlist?.some(item => item === id || item._id === id);
  const isOwner = user?.id === book?.owner?._id || user?.role === 'admin';

  const toggleWishlist = async () => {
    setWishlistLoading(true);
    try {
      await axios.post(`http://localhost:5000/api/auth/wishlist/${id}`);
      await fetchProfile(); // Update user context with new wishlist
    } catch (err) {
      console.error(err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (isOwner) {
      setBuyMessage("This book is added by you.");
      return;
    }

    try {
      await axios.post(
        'http://localhost:5000/api/transactions', 
        { bookId: book._id },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setBuyMessage('The seller is notified. Please check your notifications to chat.');
    } catch (err) {
      if (err.response && err.response.status === 400) {
        setBuyMessage(err.response.data.message); // e.g., "Buy request already sent"
      } else {
        setBuyMessage('Failed to send buy request.');
      }
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;
  if (error) return <div className="min-h-screen bg-gray-50 pt-20 text-center text-red-500">{error}</div>;
  if (!book) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back
        </button>

        {buyMessage && (
          <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-xl shadow-sm border border-green-200 animate-fade-in-down">
            {buyMessage}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row">
          <div className="md:w-2/5 h-96 md:h-auto relative bg-gray-100">
            <img 
              src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400'} 
              alt={book.title} 
              className="absolute inset-0 w-full h-full object-contain p-4"
            />
          </div>
          <div className="md:w-3/5 p-8 lg:p-12 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">{book.title}</h1>
                  <p className="text-xl text-gray-500 font-medium mb-6">by {book.author}</p>
                </div>
                {isOwner && (
                  <button 
                    onClick={() => navigate(`/edit-book/${book._id}`)}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                    title="Edit Book"
                  >
                    <Edit className="w-6 h-6" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-3 mb-8">
                {book.department && (
                  <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold">
                    {book.department}
                  </span>
                )}
                {book.semester && (
                  <span className="px-4 py-1.5 bg-purple-50 text-purple-700 rounded-full text-sm font-semibold">
                    Semester {book.semester}
                  </span>
                )}
                <span className="px-4 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-semibold">
                  ₹{book.price || 0}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed mb-8">
                {book.description || "No description provided for this book."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-auto">
              <button 
                onClick={handleBuyNow}
                className="flex-1 bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-all shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                <ShoppingBag className="w-6 h-6 mr-2" /> Buy Now
              </button>
              
              <button 
                onClick={toggleWishlist}
                disabled={wishlistLoading}
                className={`flex-1 sm:flex-none px-8 py-4 rounded-xl font-bold text-lg border-2 flex items-center justify-center transition-all ${
                  isWishlisted 
                    ? 'border-pink-500 text-pink-500 hover:bg-pink-50' 
                    : 'border-gray-300 text-gray-700 hover:border-pink-500 hover:text-pink-500'
                }`}
              >
                <Heart className={`w-6 h-6 mr-2 ${isWishlisted ? 'fill-current' : ''}`} /> 
                {isWishlisted ? 'Wishlisted' : 'Wishlist'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookDetails;
