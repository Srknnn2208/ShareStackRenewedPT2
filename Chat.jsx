import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { ArrowLeft, Send, CheckCircle } from 'lucide-react';

function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messageText, setMessageText] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchTransaction = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/transactions/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTransaction(res.data);
      setError('');
      
      // Mark as read in the background
      axios.post(`http://localhost:5000/api/transactions/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }).then(() => {
        window.dispatchEvent(new Event('notificationsRead'));
      }).catch(e => console.error("Failed to mark as read", e));
      
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError('This transaction has been closed or deleted.');
      } else {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransaction();
    const interval = setInterval(fetchTransaction, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transaction?.messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    
    try {
      await axios.post(`http://localhost:5000/api/transactions/${id}/message`, 
        { text: messageText },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setMessageText('');
      fetchTransaction();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAsSold = async () => {
    if (!window.confirm("Are you sure you want to mark this as sold? The book will be deleted and this chat will be removed.")) return;
    
    setIsCompleting(true);
    try {
      await axios.post(`http://localhost:5000/api/transactions/${id}/complete`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      navigate('/notifications');
    } catch (err) {
      console.error(err);
      alert('Failed to mark as sold.');
      setIsCompleting(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;
  
  if (error) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto py-12 px-4 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{error}</h2>
          <button onClick={() => navigate('/notifications')} className="text-indigo-600 hover:underline">
            Return to Notifications
          </button>
        </div>
      </div>
    </div>
  );

  if (!transaction) return null;

  const isSeller = transaction.seller._id === user?.id;
  const otherUserRole = isSeller ? 'Buyer' : 'Seller';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col h-[calc(100vh-64px)]">
        
        {/* Header */}
        <div className="bg-white p-4 rounded-t-2xl shadow-sm border-b border-gray-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/notifications')} className="text-gray-500 hover:text-gray-900 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {transaction.book?.title || 'Deleted Book'}
              </h2>
              <p className="text-sm text-gray-500">
                Chat with <span className="font-semibold text-indigo-600">{otherUserRole}</span>
              </p>
            </div>
          </div>
          
          {isSeller && transaction.status !== 'sold' && (
            <button 
              onClick={handleMarkAsSold}
              disabled={isCompleting}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
            >
              {isCompleting ? 'Processing...' : 'Mark as Sold'}
            </button>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-white overflow-y-auto p-4 sm:p-6 shadow-sm border-x border-gray-100 flex flex-col gap-4">
          {transaction.messages.length === 0 ? (
            <div className="text-center text-gray-400 my-auto">
              No messages yet. Start the conversation!
            </div>
          ) : (
            transaction.messages.map((msg, index) => {
              const isMe = msg.sender._id === user?.id;
              const senderRole = msg.sender._id === transaction.seller._id ? 'Seller' : 'Buyer';
              return (
                <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-xs text-gray-400 mb-1 mx-1">
                    {isMe ? 'You' : senderRole}
                  </span>
                  <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                    isMe 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-gray-100 text-gray-800 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {transaction.status !== 'sold' ? (
          <form onSubmit={handleSendMessage} className="bg-white p-4 rounded-b-2xl shadow-sm border-t border-gray-100 flex items-center gap-2">
            <input 
              type="text" 
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            <button 
              type="submit"
              disabled={!messageText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white p-3 rounded-xl transition-colors shadow-sm"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        ) : (
          <div className="bg-gray-50 p-4 rounded-b-2xl shadow-sm border-t border-gray-100 text-center text-gray-500 font-medium">
            This book has been sold. The chat is closed.
          </div>
        )}

      </div>
    </div>
  );
}

export default Chat;
