import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { discussionsAPI } from '../services/api';
import DiscussionCard from '../components/DiscussionCard';
import { Search, PlusCircle, Filter, BookOpen, MessageSquareCode } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  const categories = ['General', 'Tech', 'Q&A', 'Projects', 'Announcements'];

  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      const res = await discussionsAPI.getDiscussions({
        category: category || undefined,
        search: search || undefined
      });
      setDiscussions(res.data.data);
    } catch (err) {
      setError('Failed to load discussions. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, [category]); // refetch when category filter changes

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDiscussions();
  };

  const handleVote = async (discussionId, type) => {
    if (!user) {
      alert('Please log in to vote.');
      return;
    }

    try {
      const res = await discussionsAPI.voteDiscussion(discussionId, type);
      const { upvotes, downvotes } = res.data;
      
      // Update local state with new votes list
      setDiscussions(prev => 
        prev.map(d => {
          if (d._id === discussionId) {
            return { ...d, upvotes, downvotes };
          }
          return d;
        })
      );
    } catch (err) {
      console.error('Error voting:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8 relative">
      
      {/* Left Column: Filters & Controls */}
      <div className="w-full lg:w-64 shrink-0 flex flex-col gap-6">
        
        {/* Create Post Banner */}
        {user ? (
          <Link
            to="/create-discussion"
            className="flex items-center justify-center gap-2 w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all duration-200 cursor-pointer"
          >
            <PlusCircle size={18} />
            Create Discussion
          </Link>
        ) : (
          <div className="glass-panel p-4 rounded-xl text-center border border-white/5">
            <p className="text-slate-400 text-xs mb-3">Join our developer circle to write posts!</p>
            <Link
              to="/login"
              className="block w-full bg-brand-500/10 border border-brand-500/20 text-brand-300 font-bold py-2 rounded-lg text-sm hover:bg-brand-500 hover:text-white transition-all duration-200"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Filter Panel */}
        <div className="glass-panel rounded-xl p-5 border border-white/5">
          <div className="flex items-center gap-2 pb-4 mb-4 border-b border-white/5 text-slate-300 font-bold text-sm uppercase tracking-wider">
            <Filter size={16} className="text-brand-400" />
            <span>Category Filter</span>
          </div>

          <div className="flex flex-col gap-1">
            <button
              onClick={() => setCategory('')}
              className={`text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                category === ''
                  ? 'bg-brand-500/20 text-brand-300 font-bold border-l-4 border-brand-500 pl-2'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                  category === cat
                    ? 'bg-brand-500/20 text-brand-300 font-bold border-l-4 border-brand-500 pl-2'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Right Column: Search & Threads List */}
      <div className="flex-1 flex flex-col gap-6">
        
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 text-slate-500" size={18} />
            <input
              type="text"
              className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-all"
              placeholder="Search discussions by keyword, topic, or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/10 px-5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Discussions Area */}
        {error && <div className="text-red-400 text-center py-4 bg-red-500/5 rounded-xl border border-red-500/10">{error}</div>}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <span className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></span>
            <p className="text-slate-400 text-sm">Fetching discussion threads...</p>
          </div>
        ) : discussions.length > 0 ? (
          <div className="flex flex-col gap-4">
            {discussions.map((d) => (
              <DiscussionCard
                key={d._id}
                discussion={d}
                onVote={handleVote}
                currentUser={user}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel text-center py-16 px-4 rounded-xl border border-white/5 flex flex-col items-center gap-4">
            <div className="bg-slate-900/50 p-4 rounded-full border border-white/5 text-slate-500">
              <BookOpen size={40} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-1">No Discussions Found</h3>
              <p className="text-slate-400 text-sm max-w-sm">
                There are no active discussions in this filter. Be the first to start a thread!
              </p>
            </div>
            {user && (
              <Link
                to="/create-discussion"
                className="bg-brand-500/10 border border-brand-500/20 hover:bg-brand-500 hover:text-white text-brand-300 font-bold px-5 py-2.5 rounded-xl transition-all duration-200 text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle size={15} />
                Create New Thread
              </Link>
            )}
          </div>
        )}

      </div>

    </div>
  );
};

export default Dashboard;
