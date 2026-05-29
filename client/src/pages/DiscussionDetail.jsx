import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { discussionsAPI, commentsAPI } from '../services/api';
import CommentSection from '../components/CommentSection';
import { ArrowLeft, ArrowUp, ArrowDown, Trash2, Tag, Calendar, User } from 'lucide-react';

const DiscussionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [discussion, setDiscussion] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDiscussionDetails = async () => {
    setLoading(true);
    try {
      // Fetch post and comments in parallel
      const [discRes, commRes] = await Promise.all([
        discussionsAPI.getDiscussion(id),
        commentsAPI.getComments(id)
      ]);
      setDiscussion(discRes.data.data);
      setComments(commRes.data.data);
    } catch (err) {
      setError('Discussion not found or database read error.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussionDetails();
  }, [id]);

  const handleVote = async (type) => {
    if (!user) {
      alert('Please log in to vote.');
      return;
    }
    try {
      const res = await discussionsAPI.voteDiscussion(id, type);
      const { upvotes, downvotes } = res.data;
      setDiscussion(prev => ({ ...prev, upvotes, downvotes }));
    } catch (err) {
      console.error('Error voting:', err);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this discussion thread? This action cannot be undone.')) {
      return;
    }

    try {
      await discussionsAPI.deleteDiscussion(id);
      navigate('/');
    } catch (err) {
      console.error('Failed to delete post:', err);
      alert('Failed to delete discussion.');
    }
  };

  const handleAddComment = async (content, parentCommentId = null) => {
    try {
      const res = await commentsAPI.createComment({
        content,
        discussionId: id,
        parentCommentId
      });
      // Append the newly created populated comment
      setComments(prev => [...prev, res.data.data]);
    } catch (err) {
      console.error('Error adding comment:', err);
      alert('Could not post comment.');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentsAPI.deleteComment(commentId);
      // Remove deleted comment and any of its children from local state
      setComments(prev => prev.filter(c => c._id !== commentId && c.parentComment !== commentId));
    } catch (err) {
      console.error('Error deleting comment:', err);
      alert('Could not delete comment.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></span>
        <p className="text-slate-400 text-sm">Loading discussion details...</p>
      </div>
    );
  }

  if (error || !discussion) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h3 className="text-xl font-bold text-red-400 mb-2">Error</h3>
        <p className="text-slate-400 mb-6">{error || 'Post not found'}</p>
        <Link to="/" className="bg-brand-500 hover:bg-brand-600 text-white px-5 py-2.5 rounded-xl font-semibold">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const score = (discussion.upvotes || []).length - (discussion.downvotes || []).length;
  const hasUpvoted = user ? (discussion.upvotes || []).includes(user.id) : false;
  const hasDownvoted = user ? (discussion.downvotes || []).includes(user.id) : false;

  const isAuthorOrMod = user && (
    user.id === discussion.author?._id ||
    user.id === discussion.author?.id ||
    user.role === 'ADMIN' ||
    user.role === 'MOD'
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors duration-200">
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <div className="glass-panel rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl relative">
        {/* Core Post Layout */}
        <div className="flex gap-6">
          
          {/* Vote box (large screen) */}
          <div className="hidden md:flex flex-col items-center justify-start gap-2 bg-slate-900/40 p-2.5 rounded-xl border border-white/5 h-fit">
            <button
              onClick={() => handleVote('upvote')}
              className={`p-1.5 rounded hover:bg-white/5 transition-all cursor-pointer ${hasUpvoted ? 'text-brand-500' : 'text-slate-400 hover:text-white'}`}
            >
              <ArrowUp size={20} />
            </button>
            <span className={`text-base font-bold ${hasUpvoted ? 'text-brand-400' : hasDownvoted ? 'text-red-400' : 'text-slate-200'}`}>
              {score}
            </span>
            <button
              onClick={() => handleVote('downvote')}
              className={`p-1.5 rounded hover:bg-white/5 transition-all cursor-pointer ${hasDownvoted ? 'text-red-400' : 'text-slate-400 hover:text-white'}`}
            >
              <ArrowDown size={20} />
            </button>
          </div>

          {/* Main content body */}
          <div className="flex-1">
            {/* Header info */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <span className="bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                {discussion.category}
              </span>
              <span className="text-slate-500 text-xs flex items-center gap-1">
                <Calendar size={12} />
                {new Date(discussion.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-6 leading-tight">
              {discussion.title}
            </h1>

            {/* Author card row */}
            <div className="flex items-center justify-between bg-slate-900/30 border border-white/5 p-4 rounded-xl mb-6">
              <div className="flex items-center space-x-3">
                <img
                  src={discussion.author?.avatar}
                  alt={discussion.author?.username}
                  className="w-10 h-10 rounded-full bg-slate-800"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-100">{discussion.author?.username}</span>
                    {discussion.author?.role && discussion.author?.role !== 'MEMBER' && (
                      <span className="text-[9px] bg-brand-500/20 text-brand-300 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wider">
                        {discussion.author.role}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-500 text-xs">Thread Author</span>
                </div>
              </div>

              {isAuthorOrMod && (
                <button
                  onClick={handleDeletePost}
                  className="text-slate-400 hover:text-red-400 transition-colors duration-200 flex items-center gap-1 cursor-pointer font-semibold text-xs py-2 px-3 hover:bg-red-500/5 rounded-lg border border-transparent hover:border-red-500/10"
                >
                  <Trash2 size={14} />
                  Delete Thread
                </button>
              )}
            </div>

            {/* Main Text Content */}
            <div className="text-slate-200 leading-relaxed text-base whitespace-pre-wrap pb-6 border-b border-white/5">
              {discussion.content}
            </div>

            {/* Tag List */}
            {discussion.tags && discussion.tags.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-4">
                {discussion.tags.map((tag, idx) => (
                  <span key={idx} className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1 rounded-lg flex items-center gap-1 font-mono">
                    <Tag size={10} />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Voting (Mobile view only) */}
            <div className="flex md:hidden items-center justify-start gap-4 mt-6 bg-slate-900/40 p-3 rounded-xl border border-white/5 w-fit">
              <button
                onClick={() => handleVote('upvote')}
                className={`p-1.5 rounded hover:bg-white/5 transition-all cursor-pointer ${hasUpvoted ? 'text-brand-500' : 'text-slate-400'}`}
              >
                <ArrowUp size={18} />
              </button>
              <span className={`text-sm font-bold ${hasUpvoted ? 'text-brand-400' : hasDownvoted ? 'text-red-400' : 'text-slate-200'}`}>
                {score}
              </span>
              <button
                onClick={() => handleVote('downvote')}
                className={`p-1.5 rounded hover:bg-white/5 transition-all cursor-pointer ${hasDownvoted ? 'text-red-400' : 'text-slate-400'}`}
              >
                <ArrowDown size={18} />
              </button>
            </div>

            {/* Comments block integration */}
            <CommentSection
              comments={comments}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              currentUser={user}
            />

          </div>

        </div>
      </div>
    </div>
  );
};

export default DiscussionDetail;
