import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Search,
  BookOpen,
  History,
  Lock,
  ArrowRight,
  CheckCircle,
  Database,
  Cpu,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 overflow-hidden">
        {/* Background glow gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-brand-500/15 blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute top-1/3 right-10 w-[300px] h-[250px] bg-purple-500/15 blur-[100px] rounded-full pointer-events-none -z-10"></div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-brand-500/30 text-brand-300 text-xs font-semibold shadow-lg shadow-brand-500/10 mb-6 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-brand-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>CampusConnect AI • Retrieval-Augmented Generation</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.15] font-['Outfit']">
            Your AI-Powered <br />
            <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
              College Information Assistant
            </span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Ask questions and get precise answers retrieved directly from official college policy handbooks, academic calendars, hostel rules, and placement brochures.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? "/chat" : "/signup"}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-brand-600 via-brand-500 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-xl shadow-brand-600/25 transition-all hover:scale-[1.03] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <span>Start Asking Questions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to={isAdmin ? "/admin/dashboard" : "/login"}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-sm text-slate-300 bg-slate-900/80 border border-slate-800 hover:bg-slate-800/90 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <span>{isAdmin ? "Admin Dashboard" : "Admin / Staff Portal"}</span>
            </Link>
          </div>

          {/* Trust points */}
          <div className="mt-12 pt-8 border-t border-slate-800/60 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto text-xs font-medium text-slate-400">
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Zero Hallucinations</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Exact Page Citations</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>ChromaDB Vector Search</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Department Filters</span>
            </div>
          </div>
        </div>
      </section>

      {/* RAG Workflow Showcase */}
      <section className="py-16 bg-slate-950/60 border-y border-slate-800/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Outfit']">How Real RAG Works Here</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Unlike generic chatbots that guess answers, CampusConnect AI retrieves ground-truth chunks from official college PDFs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-brand-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">1. Official Document Indexing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                College handbooks, hostel rules, and syllabus PDFs are parsed page-by-page, chunked, and embedded into a high-dimensional vector space via ChromaDB.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-purple-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">2. Semantic Vector Retrieval</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                When a student asks a question, the query is embedded and searched for similarity against all document chunks, filtering by department if requested.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">3. Verified Answer + Source Cards</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                The LLM synthesizes an answer using strictly the retrieved context, citing exact page numbers and document titles. Unknown topics are logged for admin review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Outfit']">Everything Students & Admins Need</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Built with production-ready standards, modular Python FastAPI services, and intuitive React interfaces.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">AI-Powered Answers</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Instant responses synthesized directly from official university regulations and guidelines.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Verified Document Sources</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Every answer highlights the exact PDF title, page number, and department for transparent verification.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
              <Search className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Smart Semantic Search</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Finds relevant context by conceptual meaning even if students use colloquial slang or phrasing.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <History className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Conversation History</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Pick up previous chat sessions anytime with persistent MongoDB storage and full message threads.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Knowledge Gap Analysis</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Unanswered student inquiries automatically cluster into actionable topics for administrators to address.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-base">Secure Knowledge Base</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              JWT authentication, encrypted passwords, and role-based access control for student and admin portals.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/80 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium text-slate-400">
            <img src="/logo.svg" alt="Logo" className="w-5 h-5" />
            <span>CampusConnect AI – Official College RAG Platform</span>
          </div>
          <div>Built with FastAPI, ChromaDB, MongoDB Atlas & React.</div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
