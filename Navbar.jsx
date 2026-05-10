import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, PlusCircle, User, Heart, Bell } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await axios.get('http://localhost:5000/api/transactions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      const count = res.data.filter(t => {
        const isSeller = t.seller._id === user.id;
        if (isSeller) {
          return !t.sellerHasRead;
        } else {
          return !t.buyerHasRead;
        }
      }).length;
      
      setNotificationCount(count);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // Poll every 10 seconds
    
    const handleRead = () => fetchNotifications();
    window.addEventListener('notificationsRead', handleRead);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('notificationsRead', handleRead);
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
              <BookOpen className="text-indigo-600" size={24} />
            </div>
            <span className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              ShareStack
            </span>
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link to="/add-book" className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <PlusCircle size={18} /> Add Book
                </Link>
                <Link to="/wishlist" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors">
                  <Heart size={18} className={user?.wishlist?.length > 0 ? "fill-pink-500 text-pink-500" : ""} /> Wishlist
                </Link>
                <Link to="/notifications" className="relative flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <Bell size={18} /> Notifications
                  {notificationCount > 0 && (
                    <span className="absolute top-1 right-2 w-4 h-4 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                      {notificationCount}
                    </span>
                  )}
                </Link>
                <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <User size={18} /> {user.name}
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <LogOut size={18} /> <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">Login</Link>
                <Link to="/register" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm hover:shadow">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
