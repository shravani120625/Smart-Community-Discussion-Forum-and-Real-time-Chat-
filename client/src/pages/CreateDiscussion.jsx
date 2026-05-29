import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { discussionsAPI } from '../services/api';
import { FileText, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const CreateDiscussion = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const categories = ['General', 'Tech', 'Q&A', 'Projects', 'Announcements'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !category) {
      setError('Please fill in the title, content, and category');
      return;
    }

    setError('');
    setSubmitting(true);

    // Process tags (split by comma, trim, filter empty)
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    try {
      const res = await discussionsAPI.createDiscussion({
        title,
        content,
        category,
        tags
      });

      if (res.data.success) {
        navigate('/');
      } else {
        setError(res.data.error || 'Failed to create discussion');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Server error. Failed to post.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Return path */}
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors duration-200">
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <div className="glass-panel rounded-2xl p-8 border border-white/10 shadow-2xl">
        <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
          <div className="bg-brand-500/10 text-brand-400 p-2 rounded-xl border border-brand-500/25">
            <FileText size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Create New Discussion</h2>
            <p className="text-slate-400 text-xs mt-0.5">Share your ideas, ask questions, or announce details</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-xl mb-6 flex items-center gap-2 text-sm">
            <AlertCircle size={18} className="shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Discussion Title</label>
            <input
              type="text"
              placeholder="e.g. How to structure Socket.IO listeners in MERN stack?"
              className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all font-semibold"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Grid Category & Tags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Category selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Category</label>
              <select
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition-all"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-dark-card text-slate-200">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags creation */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. react, websockets, node"
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>

          </div>

          {/* Content Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Content Body</label>
            <textarea
              placeholder="Provide a detailed explanation of your topic..."
              className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-4 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all min-h-[220px]"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {submitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <Save size={18} />
                Publish Discussion
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateDiscussion;
