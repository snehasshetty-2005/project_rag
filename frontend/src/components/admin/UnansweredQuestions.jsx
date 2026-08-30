import React, { useState } from 'react';
import { HelpCircle, CheckCircle, Clock, AlertTriangle, CheckCheck } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';

const UnansweredQuestions = ({ questions = [], onStatusUpdate }) => {
  const [filter, setFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const handleStatusChange = async (questionId, newStatus) => {
    try {
      setUpdatingId(questionId);
      await analyticsService.updateUnansweredStatus(questionId, newStatus);
      if (onStatusUpdate) onStatusUpdate(questionId, newStatus);
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    if (filter === 'all') return true;
    return q.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-3 h-3" /> Needs Knowledge (Open)
          </span>
        );
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3 h-3" /> Reviewed
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCheck className="w-3 h-3" /> Knowledge Added (Resolved)
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white font-['Outfit'] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-brand-400" />
            Unanswered Questions Queue
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Questions where relevant documents were missing in the knowledge base.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
          {['all', 'open', 'reviewed', 'resolved'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-2.5 py-1 rounded-lg font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="text-center py-10 text-xs text-slate-400">
          No unanswered questions matching this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((q) => {
            const isUpdating = updatingId === q.id;
            return (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="text-sm font-semibold text-slate-100">{q.question}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>Asked on: {new Date(q.created_at).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="text-slate-400">{q.reason}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  {getStatusBadge(q.status)}

                  <select
                    value={q.status}
                    onChange={(e) => handleStatusChange(q.id, e.target.value)}
                    disabled={isUpdating}
                    className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500 cursor-pointer disabled:opacity-50"
                  >
                    <option value="open">Mark Open</option>
                    <option value="reviewed">Mark Reviewed</option>
                    <option value="resolved">Mark Resolved</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UnansweredQuestions;
