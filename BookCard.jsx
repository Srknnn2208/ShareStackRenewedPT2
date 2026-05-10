import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit } from 'lucide-react';

const BookCard = ({ book, isEditable }) => {
  const navigate = useNavigate();

  return (
    <Link to={`/book/${book._id}`} className="group block bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden border border-gray-100 flex flex-col h-full relative">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <img 
          src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400'} 
          alt={book.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
          <span className="text-sm font-bold text-gray-900">₹{book.price || 0}</span>
        </div>
        {isEditable && (
          <button 
            onClick={(e) => { e.preventDefault(); navigate(`/edit-book/${book._id}`); }}
            className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm text-indigo-600 hover:bg-indigo-50 transition-colors"
            title="Edit Book"
          >
            <Edit size={16} />
          </button>
        )}
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-1 mb-1 group-hover:text-indigo-600 transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-1">by {book.author}</p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {book.department && (
            <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-medium truncate max-w-full">
              {book.department}
            </span>
          )}
          {book.semester && (
            <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs font-medium">
              Sem {book.semester}
            </span>
          )}
        </div>
        
        <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
          <span className="text-sm text-gray-500 font-medium">Click to view details</span>
          <span className="text-indigo-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">→</span>
        </div>
      </div>
    </Link>
  );
};

export default BookCard;
