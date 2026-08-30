import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, BookOpen, Building2 } from 'lucide-react';

const SourceCard = ({ source }) => {
  const [expanded, setExpanded] = useState(false);

  if (!source) return null;

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 text-xs transition-all hover:border-brand-500/40 hover:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0 text-brand-400">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div className="truncate">
            <h5 className="font-semibold text-slate-200 truncate" title={source.document_name}>
              {source.document_name}
            </h5>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
              <span className="flex items-center gap-1 text-brand-300 font-medium">
                <BookOpen className="w-3 h-3" /> Page {source.page_number}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-400 truncate">
                <Building2 className="w-3 h-3" /> {source.department || 'General'}
              </span>
            </div>
          </div>
        </div>

        {source.snippet && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors shrink-0"
            title={expanded ? "Hide snippet preview" : "View snippet excerpt"}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {expanded && source.snippet && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-300 bg-slate-950/60 p-2.5 rounded-lg font-mono leading-relaxed">
          "{source.snippet}"
        </div>
      )}
    </div>
  );
};

export default SourceCard;
