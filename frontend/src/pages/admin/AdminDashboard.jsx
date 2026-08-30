import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  CheckCircle2,
  HelpCircle,
  ThumbsUp,
  MessageSquare,
  ArrowRight,
  UploadCloud,
  Layers,
  AlertTriangle
} from 'lucide-react';
import Sidebar from '../../components/common/Sidebar';
import AnalyticsCard from '../../components/admin/AnalyticsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { analyticsService } from '../../services/analyticsService';
import { documentService } from '../../services/documentService';

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [recentDocs, setRecentDocs] = useState([]);
  const [unanswered, setUnanswered] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [ovData, docsData, unansData] = await Promise.all([
        analyticsService.getOverview(),
        documentService.getDocuments(),
        analyticsService.getUnansweredQuestions(null, 5)
      ]);
      setOverview(ovData);
      setRecentDocs(docsData?.slice(0, 4) || []);
      setUnanswered(unansData || []);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-950">
      <Sidebar type="admin" />

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit']">
              Admin Overview Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Live monitoring of knowledge base documents, RAG queries, and student satisfaction.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/documents"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-md shadow-brand-500/20 transition-all hover:scale-[1.02]"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload New PDF</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <LoadingSpinner text="Aggregating platform metrics..." />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top 6 KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnalyticsCard
                title="Total Users"
                value={overview?.total_users || 0}
                subtitle="Enrolled students & staff"
                icon={Users}
                color="brand"
              />
              <AnalyticsCard
                title="Total Documents"
                value={overview?.total_documents || 0}
                subtitle="Official college handbooks"
                icon={FileText}
                color="blue"
              />
              <AnalyticsCard
                title="Processed In ChromaDB"
                value={overview?.processed_documents || 0}
                subtitle="Vectorized document collections"
                icon={CheckCircle2}
                color="emerald"
              />
              <AnalyticsCard
                title="Total Questions Asked"
                value={overview?.total_questions || 0}
                subtitle="Student AI inquiries"
                icon={MessageSquare}
                color="purple"
              />
              <AnalyticsCard
                title="Unanswered Questions"
                value={overview?.unanswered_questions || 0}
                subtitle="Knowledge gaps to fill"
                icon={HelpCircle}
                color="amber"
              />
              <AnalyticsCard
                title="Helpful Answer Rate"
                value={`${overview?.helpful_percentage || 100}%`}
                subtitle="Verified student feedback"
                icon={ThumbsUp}
                color="rose"
              />
            </div>

            {/* Middle Section: Recent Documents & Unanswered Questions Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recently Uploaded Documents */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white font-['Outfit'] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-400" />
                      Recently Uploaded Documents
                    </h3>
                    <Link
                      to="/admin/documents"
                      className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1"
                    >
                      Manage All <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  {recentDocs.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500">
                      No documents uploaded yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {recentDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-200 truncate">{doc.title}</div>
                            <div className="text-[11px] text-slate-500">
                              {doc.department} • {doc.total_chunks} chunks
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                            {doc.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Unanswered Questions Preview */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white font-['Outfit'] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      Missing Knowledge Questions
                    </h3>
                    <Link
                      to="/admin/analytics"
                      className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                    >
                      View All <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  {unanswered.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500">
                      Zero unanswered questions! Knowledge base is comprehensive.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {unanswered.map((q) => (
                        <div
                          key={q.id}
                          className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-200 truncate">{q.question}</div>
                            <div className="text-[10px] text-slate-500">
                              Status: <span className="text-amber-400 uppercase">{q.status}</span>
                            </div>
                          </div>
                          <span className="text-[11px] text-slate-500 shrink-0">
                            {new Date(q.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
