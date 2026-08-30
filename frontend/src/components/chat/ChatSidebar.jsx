import React from 'react';
import { Plus, MessageSquare, Trash2, ChevronRight } from 'lucide-react';

const ChatSidebar = ({
  chats = [],
  currentChatId = null,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isOpen = true
}) => {
  return (
    <div className={`w-72 shrink-0 glass-panel border-r border-slate-800 flex flex-col justify-between h-full transition-all ${isOpen ? 'block' : 'hidden lg:block'}`}>
      <div className="p-3 flex flex-col h-full overflow-hidden">
        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white text-sm font-semibold shadow-md shadow-brand-600/20 transition-all hover:scale-[1.01] active:scale-[0.99] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>

        {/* Chats History List */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-1 pr-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
            Recent Conversations
          </div>

          {chats.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 px-3">
              No conversations yet. Ask your first question to get started!
            </div>
          ) : (
            chats.map((chat) => {
              const active = currentChatId === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className={`group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                    active
                      ? 'bg-slate-850 text-brand-300 border border-brand-500/30 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-900/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate min-w-0">
                    <MessageSquare className={`w-4 h-4 shrink-0 ${active ? 'text-brand-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                    <span className="truncate">{chat.title || 'Untitled Conversation'}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-all"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;
