import React, { useState } from 'react';
import { Reply, Trash2, Send, CornerDownRight } from 'lucide-react';

const CommentNode = ({ comment, allComments, onReply, onDelete, currentUser }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');

  // Find child comments/replies recursively
  const replies = allComments.filter(c => c.parentComment === comment._id);

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onReply(replyText, comment._id);
    setReplyText('');
    setShowReplyForm(false);
  };

  const isAuthorOrMod = currentUser && (
    currentUser.id === comment.author?._id || 
    currentUser.id === comment.author?.id ||
    currentUser.role === 'ADMIN' ||
    currentUser.role === 'MOD'
  );

  return (
    <div className="flex flex-col gap-2 mt-4">
      <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 flex gap-4 transition-all hover:border-slate-800">
        <img
          src={comment.author?.avatar}
          alt={comment.author?.username}
          className="w-8 h-8 rounded-full bg-slate-800 self-start"
        />
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-100">{comment.author?.username}</span>
                {comment.author?.role && comment.author?.role !== 'MEMBER' && (
                  <span className="text-[9px] bg-brand-500/20 text-brand-300 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wider">
                    {comment.author.role}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">{comment.content}</p>
          </div>

          {/* Action Row */}
          <div className="flex gap-4 mt-3 pt-2 border-t border-white/5">
            {currentUser && (
              <button
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="text-xs text-slate-400 hover:text-brand-400 transition-colors duration-200 flex items-center gap-1 cursor-pointer font-semibold"
              >
                <Reply size={13} />
                Reply
              </button>
            )}
            {isAuthorOrMod && (
              <button
                onClick={() => onDelete(comment._id)}
                className="text-xs text-slate-400 hover:text-red-400 transition-colors duration-200 flex items-center gap-1 cursor-pointer font-semibold ml-auto"
              >
                <Trash2 size={13} />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reply input field (toggled open) */}
      {showReplyForm && (
        <form onSubmit={handleReplySubmit} className="flex gap-2 ml-8 mt-2 items-center">
          <CornerDownRight size={16} className="text-brand-500" />
          <input
            type="text"
            className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
            placeholder={`Reply to ${comment.author?.username}...`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <button
            type="submit"
            className="bg-brand-500 hover:bg-brand-600 text-white rounded-lg p-2 transition-all cursor-pointer"
          >
            <Send size={14} />
          </button>
        </form>
      )}

      {/* Render child replies recursively */}
      {replies.length > 0 && (
        <div className="pl-6 border-l border-white/5 space-y-2 mt-2">
          {replies.map(reply => (
            <CommentNode
              key={reply._id}
              comment={reply}
              allComments={allComments}
              onReply={onReply}
              onDelete={onDelete}
              currentUser={currentUser}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CommentSection = ({ comments, onAddComment, onDeleteComment, currentUser }) => {
  const [newCommentText, setNewCommentText] = useState('');

  // Top level comments are those with null or undefined parentComment
  const topLevelComments = comments.filter(c => !c.parentComment);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onAddComment(newCommentText, null);
    setNewCommentText('');
  };

  return (
    <div className="mt-8 border-t border-white/5 pt-8">
      <h3 className="text-xl font-bold text-white mb-6">Discussion Thread ({comments.length})</h3>

      {/* Top level add comment form */}
      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex flex-col gap-2">
            <textarea
              className="bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 min-h-[100px] w-full"
              placeholder="What are your thoughts on this? Add a comment..."
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
            />
            <button
              type="submit"
              className="bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl self-end flex items-center gap-1.5 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all duration-200 cursor-pointer"
            >
              <Send size={14} />
              Post Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-slate-900/20 text-center p-4 rounded-xl border border-dashed border-white/10 mb-6">
          <p className="text-slate-400 text-sm">Please login or register to add comments to this thread.</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {topLevelComments.length > 0 ? (
          topLevelComments.map(comment => (
            <CommentNode
              key={comment._id}
              comment={comment}
              allComments={comments}
              onReply={onAddComment}
              onDelete={onDeleteComment}
              currentUser={currentUser}
            />
          ))
        ) : (
          <p className="text-slate-500 text-sm text-center py-6">No comments yet. Start the conversation!</p>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
