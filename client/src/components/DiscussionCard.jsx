import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ArrowUp, ArrowDown, Tag, Clock } from 'lucide-react';

const DiscussionCard = ({ discussion, onVote, currentUser }) => {
  const { _id, title, content, category, tags, author, upvotes = [], downvotes = [], createdAt } = discussion;

  const score = upvotes.length - downvotes.length;
  const hasUpvoted = currentUser ? upvotes.includes(currentUser.id) : false;
  const hasDownvoted = currentUser ? downvotes.includes(currentUser.id) : false;

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'Tech': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'Q&A': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Projects': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Announcements': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="glass-panel hover:border-brand-500/40 rounded-xl p-5 transition-all duration-300 hover:-translate-y-0.5 group flex gap-5">
      {/* Upvotes Column */}
      <div className="flex flex-col items-center justify-start gap-2 bg-slate-900/45 px-2.5 py-3 rounded-lg h-fit border border-white/5">
        <button
          onClick={(e) => { e.preventDefault(); onVote(_id, 'upvote'); }}
          className={`p-1.5 rounded hover:bg-white/5 transition-all cursor-pointer ${hasUpvoted ? 'text-brand-500' : 'text-slate-400 hover:text-white'}`}
          title="Upvote"
        >
          <ArrowUp size={18} />
        </button>
        <span className={`text-sm font-bold ${hasUpvoted ? 'text-brand-400' : hasDownvoted ? 'text-red-400' : 'text-slate-200'}`}>
          {score}
        </span>
        <button
          onClick={(e) => { e.preventDefault(); onVote(_id, 'downvote'); }}
          className={`p-1.5 rounded hover:bg-white/5 transition-all cursor-pointer ${hasDownvoted ? 'text-red-400' : 'text-slate-400 hover:text-white'}`}
          title="Downvote"
        >
          <ArrowDown size={18} />
        </button>
      </div>

      {/* Main content body */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Header row */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${getCategoryColor(category)}`}>
              {category}
            </span>
            <span className="text-slate-500 text-xs flex items-center gap-1">
              <Clock size={12} />
              {formatDate(createdAt)}
            </span>
          </div>

          {/* Title & snippet */}
          <Link to={`/discussion/${_id}`}>
            <h3 className="text-lg font-bold text-white group-hover:text-brand-400 transition-colors duration-200 line-clamp-1 mb-1">
              {title}
            </h3>
          </Link>
          <p className="text-slate-400 text-sm line-clamp-2 mb-4 leading-relaxed">
            {content}
          </p>
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between border-t border-white/5 pt-3 flex-wrap gap-2">
          {/* Author node */}
          <div className="flex items-center space-x-2">
            <img
              src={author?.avatar}
              alt={author?.username}
              className="w-6 h-6 rounded-full bg-slate-800"
            />
            <span className="text-xs text-slate-300 font-medium">
              Posted by <span className="text-slate-200 font-semibold">{author?.username}</span>
            </span>
          </div>

          {/* Tags */}
          <div className="flex gap-1.5 flex-wrap">
            {tags && tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded flex items-center gap-1 font-mono">
                <Tag size={8} />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscussionCard;
