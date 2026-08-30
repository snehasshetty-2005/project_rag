import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Filter, CornerDownLeft } from 'lucide-react';

const departments = [
  { value: 'all', label: 'All Departments' },
  { value: 'Academics', label: 'Academics & Exams' },
  { value: 'Hostel', label: 'Hostel & Mess' },
  { value: 'Administration', label: 'Scholarships & Admin' },
  { value: 'Placement Cell', label: 'Placements & Career' },
  { value: 'Library', label: 'Library' },
  { value: 'Computer Science', label: 'Computer Science' },
];

const ChatInput = ({ onSendMessage, disabled = false }) => {
  const [text, setText] = useState('');
  const [department, setDepartment] = useState('all');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || disabled) return;
    onSendMessage(text.trim(), department === 'all' ? null : department);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e) => {
    setText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-2xl p-2 sm:p-3 border border-slate-800 shadow-xl focus-within:border-brand-500/60 focus-within:ring-1 focus-within:ring-brand-500/20 transition-all"
      >
        {/* Department Filter & Controls bar */}
        <div className="flex items-center justify-between gap-2 px-2 pb-2 mb-1 border-b border-slate-800/60 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Filter className="w-3.5 h-3.5 text-brand-400" />
            <span className="hidden sm:inline">Search Scope:</span>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              {departments.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400">
            <span>Press</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">Enter ↵</kbd>
            <span>to ask</span>
          </div>
        </div>

        {/* Input Text Area and Send Button */}
        <div className="flex items-end gap-2 px-1">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask a question about courses, admissions, exams, hostel, scholarships..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-400 text-sm resize-none focus:outline-none py-1.5 max-h-32 leading-relaxed"
          />

          <button
            type="submit"
            disabled={!text.trim() || disabled}
            className={`p-2.5 rounded-xl shrink-0 transition-all flex items-center justify-center ${
              text.trim() && !disabled
                ? 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-md shadow-brand-500/20 scale-100 hover:scale-105'
                : 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
            }`}
            title="Send Question"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;
