import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';

function Profile() {
  const { user, updateProfileState } = useContext(AuthContext);
  const [profileData, setProfileData] = useState({
    name: '',
    department: '',
    semester: ''
  });
  const [ownedBooks, setOwnedBooks] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/profile');
      setProfileData({
        name: res.data.user.name || '',
        department: res.data.user.department || '',
        semester: res.data.user.semester || ''
      });
      setWishlist(res.data.user.wishlist || []);
      setOwnedBooks(res.data.ownedBooks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await axios.put('http://localhost:5000/api/auth/profile', profileData);
      updateProfileState(res.data);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Profile Settings Section */}
        <section className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Profile Settings</h2>
          {message && (
            <div className={`mb-6 p-4 rounded-xl shadow-sm ${message.includes('success') ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'} border`}>
              {message}
            </div>
          )}
          <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input type="text" name="name" value={profileData.name} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input type="text" name="department" value={profileData.department} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                <input type="number" name="semester" value={profileData.semester} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow flex items-center justify-center min-w-[150px]">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>



        {/* My Added Books Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900">My Added Books</h2>
          </div>
          {ownedBooks.length === 0 ? (
            <div className="bg-white rounded-2xl shadow p-8 text-center text-gray-500">You haven't added any books yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {ownedBooks.map(book => (
                <BookCard key={book._id} book={book} isEditable={true} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default Profile;
