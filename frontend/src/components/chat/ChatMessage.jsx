import React from 'react';
import { User, Sparkles, AlertCircle } from 'lucide-react';
import ConfidenceBadge from './ConfidenceBadge';
import SourceCard from './SourceCard';
import FeedbackButtons from './FeedbackButtons';

const ChatMessage = ({ message, isStreaming = false, statusStep = "Searching college documents..." }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`flex gap-3.5 my-4 ${isAssistant ? 'justify-start' : 'justify-end'} group`}>
      {/* Avatar for assistant */}
      {isAssistant && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-brand-500/20 mt-1">
          <Sparkles className="w-4 h-4" />
        </div>
      )}

      {/* Message content container */}
      <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${isAssistant ? 'items-start' : 'items-end'}`}>
        <div
          className={`px-4 py-3.5 rounded-2xl text-sm leading-relaxed ${
            isAssistant
              ? 'bg-slate-900/90 border border-slate-800 text-slate-100 shadow-sm rounded-tl-sm'
              : 'bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-md shadow-brand-600/10 rounded-tr-sm'
          }`}
        >
          {isStreaming ? (
            <div className="flex items-center gap-3 py-1 text-slate-300">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
              <span className="text-xs font-medium text-brand-300 animate-pulse">{statusStep}</span>
            </div>
          ) : (
            <div className="space-y-2 whitespace-pre-wrap">
              {message.content}
            </div>
          )}
        </div>

        {/* Assistant Metadata: Confidence Badge, Sources, Feedback */}
        {isAssistant && !isStreaming && (
          <div className="w-full mt-3 space-y-3 pl-1">
            {/* Confidence Badge */}
            {message.confidence && (
              <div className="flex items-center gap-2">
                <ConfidenceBadge confidence={message.confidence} />
              </div>
            )}

            {/* Source Citations */}
            {message.sources && message.sources.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Official Document Sources ({message.sources.length}):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {message.sources.map((source, index) => (
                    <SourceCard key={index} source={source} />
                  ))}
                </div>
              </div>
            )}

            {/* Feedback & Timestamp */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
              <FeedbackButtons messageId={message.id || message._id || 'temp'} />
              {message.created_at && (
                <span className="text-[10px] text-slate-400">
                  {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        )}

        {/* User timestamp */}
        {!isAssistant && message.created_at && (
          <span className="text-[10px] text-slate-400 mt-1 pr-1">
            {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      {/* Avatar for User */}
      {!isAssistant && (
        <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-1">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
