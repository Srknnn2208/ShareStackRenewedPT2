import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Inbox, Send } from 'lucide-react';

function Notifications() {
  const { user } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/transactions', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setTransactions(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  if (loading) return <div className="min-h-screen bg-gray-50 pt-20 text-center">Loading...</div>;

  const incomingRequests = transactions.filter(t => t.seller._id === user?.id);
  const outgoingRequests = transactions.filter(t => t.buyer._id === user?.id);

  const RequestList = ({ title, reqs, icon }) => (
    <div className="mb-12">
      <div className="flex items-center gap-2 mb-6">
        {icon}
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      {reqs.length === 0 ? (
        <p className="text-gray-500 bg-white p-6 rounded-xl shadow-sm">No {title.toLowerCase()} at the moment.</p>
      ) : (
        <div className="grid gap-4">
          {reqs.map(t => (
            <Link 
              key={t._id} 
              to={`/chat/${t._id}`}
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between border border-gray-100"
            >
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-1">{t.book?.title || 'Deleted Book'}</h3>
                <p className="text-gray-600 text-sm">
                  {t.seller._id === user?.id ? (
                    <>Buyer wants to buy this book.</>
                  ) : (
                    <>Chat with the Seller</>
                  )}
                </p>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  t.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                }`}>
                  {t.status}
                </span>
                <div className="mt-2 text-indigo-600 font-medium text-sm flex items-center gap-1 hover:underline">
                  Open Chat &rarr;
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <RequestList title="Incoming Requests" reqs={incomingRequests} icon={<Inbox className="text-indigo-600" size={28} />} />
        <RequestList title="Outgoing Requests" reqs={outgoingRequests} icon={<Send className="text-purple-600" size={28} />} />
      </div>
    </div>
  );
}

export default Notifications;
