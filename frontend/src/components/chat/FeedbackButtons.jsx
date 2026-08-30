import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Check, MessageSquare } from 'lucide-react';
import { chatService } from '../../services/chatService';

const FeedbackButtons = ({ messageId }) => {
  const [rating, setRating] = useState(null);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRating = async (selectedRating) => {
    setRating(selectedRating);
    if (selectedRating === 'not_helpful') {
      setShowCommentInput(true);
    } else {
      // Direct submit for helpful
      try {
        setLoading(true);
        await chatService.submitFeedback(messageId, 'helpful');
        setSubmitted(true);
      } catch (err) {
        console.error("Failed to submit feedback:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await chatService.submitFeedback(messageId, rating, comment);
      setSubmitted(true);
      setShowCommentInput(false);
    } catch (err) {
      console.error("Failed to submit comment feedback:", err);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium py-1">
        <Check className="w-3.5 h-3.5" />
        <span>Feedback received! Thank you.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <span>Was this answer helpful?</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleRating('helpful')}
            disabled={loading}
            className={`p-1.5 rounded-lg border transition-all flex items-center gap-1 ${
              rating === 'helpful'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30'
            }`}
            title="Helpful answer"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">Yes</span>
          </button>

          <button
            onClick={() => handleRating('not_helpful')}
            disabled={loading}
            className={`p-1.5 rounded-lg border transition-all flex items-center gap-1 ${
              rating === 'not_helpful'
                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/30'
            }`}
            title="Not helpful / inaccurate"
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">No</span>
          </button>
        </div>
      </div>

      {/* Optional feedback comment dialog */}
      {showCommentInput && (
        <form onSubmit={handleCommentSubmit} className="flex flex-col gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
          <label className="text-slate-300 font-medium flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-brand-400" />
            How can we improve this answer? (Optional)
          </label>
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="e.g. Information was incomplete or outdated..."
            className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-brand-500"
          />
          <div className="flex items-center justify-end gap-2 mt-1">
            <button
              type="button"
              onClick={() => { setShowCommentInput(false); setSubmitted(true); }}
              className="px-2.5 py-1 rounded-md text-slate-400 hover:text-slate-200 text-[11px]"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1 rounded-md bg-brand-600 hover:bg-brand-500 text-white font-medium text-[11px] transition-colors"
            >
              Submit Feedback
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default FeedbackButtons;
