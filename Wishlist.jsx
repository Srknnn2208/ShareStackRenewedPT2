import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { AuthContext } from '../context/AuthContext';
import { Heart } from 'lucide-react';

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/profile');
      setWishlist(res.data.user.wishlist || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="p-3 bg-pink-100 text-pink-600 rounded-xl">
            <Heart size={28} className="fill-current" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Wishlist</h1>
            <p className="text-gray-500 mt-1">Books you've saved for later</p>
          </div>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-16 text-center">
            <Heart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900">Your wishlist is empty</h3>
            <p className="mt-2 text-gray-500 max-w-sm mx-auto">Explore the library and click the heart icon on any book to add it to your wishlist.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {wishlist.map(book => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Wishlist;
