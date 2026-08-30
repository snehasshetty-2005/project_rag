import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Calendar, Trash2, ArrowRight, Search, Clock } from 'lucide-react';
import { chatService } from '../services/chatService';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ChatHistory = () => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await chatService.getChats();
      setChats(res || []);
    } catch (err) {
      console.error("Failed to load chat history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, chatId) => {
    e.stopPropagation();
    if (window.confirm("Delete this entire conversation thread?")) {
      try {
        await chatService.deleteChat(chatId);
        setChats(chats.filter((c) => c.id !== chatId));
      } catch (err) {
        console.error("Failed to delete chat:", err);
      }
    }
  };

  const filteredChats = chats.filter((c) =>
    (c.title || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-2.5">
            <Clock className="w-6 h-6 text-brand-400" />
            Your Conversation History
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review past inquiries, answers, and official citations.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <LoadingSpinner text="Loading conversation history..." />
        </div>
      ) : filteredChats.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center max-w-md mx-auto">
          <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No Conversations Found</h3>
          <p className="text-xs text-slate-400 mt-1 mb-6">
            {search ? "No matching chats for this search query." : "You haven't asked any questions yet."}
          </p>
          <button
            onClick={() => navigate('/chat')}
            className="px-5 py-2.5 rounded-xl font-semibold text-xs bg-brand-600 hover:bg-brand-500 text-white shadow-md shadow-brand-500/20"
          >
            Start First Chat
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredChats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => navigate('/chat')}
              className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-brand-500/40 transition-all cursor-pointer group flex flex-col justify-between hover:scale-[1.01]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 text-[11px] text-brand-400 font-medium">
                    <MessageSquare className="w-3.5 h-3.5" /> Session
                  </span>
                  <button
                    onClick={(e) => handleDelete(e, chat.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2">
                  {chat.title || 'Untitled Conversation'}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 text-[11px]">
                  <Calendar className="w-3 h-3" />
                  {chat.created_at ? new Date(chat.created_at).toLocaleDateString() : 'Recent'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-300 group-hover:text-brand-400 text-[11px]">
                  Open <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatHistory;
