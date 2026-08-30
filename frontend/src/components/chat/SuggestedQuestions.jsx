import React from 'react';
import { Sparkles, HelpCircle, BookOpen, Clock, Award, Home, Briefcase, Calendar } from 'lucide-react';

const SuggestedQuestions = ({ onSelectQuestion }) => {
  const suggestions = [
    {
      text: "What are the library timings and borrowing rules?",
      icon: Clock,
      category: "Library & Facilities",
      color: "from-blue-500/10 to-indigo-500/10 text-blue-400 border-blue-500/20"
    },
    {
      text: "How can I apply for a merit or need-based scholarship?",
      icon: Award,
      category: "Scholarships & Aid",
      color: "from-amber-500/10 to-orange-500/10 text-amber-400 border-amber-500/20"
    },
    {
      text: "What are the hostel curfew timings and mess schedules?",
      icon: Home,
      category: "Hostel & Living",
      color: "from-emerald-500/10 to-teal-500/10 text-emerald-400 border-emerald-500/20"
    },
    {
      text: "What placement opportunities and highest packages are available?",
      icon: Briefcase,
      category: "Placements & Career",
      color: "from-purple-500/10 to-pink-500/10 text-purple-400 border-purple-500/20"
    },
    {
      text: "When are the Autumn 2026 semester examinations scheduled?",
      icon: Calendar,
      category: "Academics & Exams",
      color: "from-cyan-500/10 to-sky-500/10 text-cyan-400 border-cyan-500/20"
    },
    {
      text: "What is the minimum attendance requirement to write final exams?",
      icon: BookOpen,
      category: "Academic Rules",
      color: "from-indigo-500/10 to-violet-500/10 text-indigo-400 border-indigo-500/20"
    }
  ];

  return (
    <div className="w-full max-w-3xl mx-auto my-6 px-4">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Anything About Campus</span>
        </div>
        <h3 className="text-xl font-bold text-white font-['Outfit']">Frequently Asked College Questions</h3>
        <p className="text-xs text-slate-400 mt-1">
          Click any sample question below or type your own question in the box.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {suggestions.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={index}
              onClick={() => onSelectQuestion(item.text)}
              className={`flex items-start gap-3 p-3.5 rounded-xl border bg-gradient-to-br ${item.color} text-left transition-all hover:scale-[1.02] hover:shadow-lg hover:border-brand-400/40 group`}
            >
              <div className="p-2 rounded-lg bg-slate-900/80 border border-white/5 shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block mb-0.5">
                  {item.category}
                </span>
                <span className="text-xs font-medium text-slate-200 group-hover:text-white leading-snug">
                  {item.text}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
