import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  HelpCircle,
  ThumbsUp,
  ThumbsDown,
  Layers,
  Sparkles,
  RefreshCw,
  MessageSquare
} from 'lucide-react';
import Sidebar from '../../components/common/Sidebar';
import UnansweredQuestions from '../../components/admin/UnansweredQuestions';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { analyticsService } from '../../services/analyticsService';

const Analytics = () => {
  const [popularQuestions, setPopularQuestions] = useState([]);
  const [unansweredQuestions, setUnansweredQuestions] = useState([]);
  const [knowledgeGaps, setKnowledgeGaps] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [popData, unansData, gapsData, fbData] = await Promise.all([
        analyticsService.getPopularQuestions(8),
        analyticsService.getUnansweredQuestions(),
        analyticsService.getKnowledgeGaps(),
        analyticsService.getFeedback(10)
      ]);
      setPopularQuestions(popData || []);
      setUnansweredQuestions(unansData || []);
      setKnowledgeGaps(gapsData || []);
      setFeedbackList(fbData || []);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = (questionId, newStatus) => {
    setUnansweredQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, status: newStatus } : q))
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-950">
      <Sidebar type="admin" />

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-emerald-400" />
              RAG Analytics & Knowledge Gaps
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Identify missing document topics, popular inquiries, and track student ratings.
            </p>
          </div>

          <button
            onClick={fetchAnalytics}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors self-start sm:self-auto"
            title="Refresh Analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <LoadingSpinner text="Computing knowledge gaps and analytics..." />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Knowledge Gap Analysis Section (Spec Section 27) */}
            <div className="glass-panel p-6 rounded-3xl border border-brand-500/30 relative overflow-hidden shadow-2xl">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-500/10 blur-3xl rounded-full pointer-events-none"></div>

              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-['Outfit']">
                    Knowledge Gap Analysis Engine
                  </h3>
                  <p className="text-xs text-slate-400">
                    High-priority missing topics detected from low-relevance student searches.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {knowledgeGaps.length === 0 ? (
                  <div className="col-span-full text-center py-6 text-xs text-slate-400">
                    No active knowledge gaps identified.
                  </div>
                ) : (
                  knowledgeGaps.map((gap, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-brand-500/40 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-slate-200">{gap.topic}</span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/25">
                            {gap.unanswered_count} {gap.unanswered_count === 1 ? 'Question' : 'Questions'}
                          </span>
                        </div>

                        {gap.sample_questions && gap.sample_questions.length > 0 && (
                          <div className="text-[11px] text-slate-400 space-y-1 mt-2">
                            <span className="font-semibold text-slate-400 block text-[10px] uppercase">Example Ask:</span>
                            <p className="italic text-slate-300 line-clamp-2">"{gap.sample_questions[0]}"</p>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-brand-400 font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Action: {gap.recommended_action}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Popular Questions & Student Feedback */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Popular Questions */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <h3 className="text-sm font-bold text-white font-['Outfit'] flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-brand-400" />
                  Most Frequently Asked Inquiries
                </h3>

                {popularQuestions.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No questions recorded yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {popularQuestions.map((q, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="font-medium text-slate-200 truncate">{q.question}</div>
                        <span className="px-2 py-0.5 rounded-lg bg-brand-500/10 text-brand-400 font-mono font-bold shrink-0">
                          {q.count}x
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Student Feedback Breakdown */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <h3 className="text-sm font-bold text-white font-['Outfit'] flex items-center gap-2 mb-4">
                  <ThumbsUp className="w-4 h-4 text-emerald-400" />
                  Recent Student Feedback Stream
                </h3>

                {feedbackList.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No student feedback submitted yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {feedbackList.map((fb) => (
                      <div
                        key={fb.id}
                        className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {fb.rating === 'helpful' ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                                <ThumbsUp className="w-3 h-3" /> Helpful
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
                                <ThumbsDown className="w-3 h-3" /> Not Helpful
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400">
                              {new Date(fb.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          {fb.comment && (
                            <p className="text-slate-300 text-[11px] italic">"{fb.comment}"</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Unanswered Questions Management Queue */}
            <UnansweredQuestions
              questions={unansweredQuestions}
              onStatusUpdate={handleStatusUpdate}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default Analytics;
