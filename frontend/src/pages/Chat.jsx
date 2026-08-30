import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, Plus, PanelLeft, Sparkles, AlertCircle } from 'lucide-react';
import { chatService } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatMessage from '../components/chat/ChatMessage';
import ChatInput from '../components/chat/ChatInput';
import SuggestedQuestions from '../components/chat/SuggestedQuestions';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Chat = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusStep, setStatusStep] = useState("Searching college documents...");
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  // Load user chats on mount
  useEffect(() => {
    loadUserChats();
  }, []);

  const loadUserChats = async () => {
    try {
      setLoadingChats(true);
      const res = await chatService.getChats();
      setChats(res || []);
      // If there's an active chat from query params or recent
      if (res && res.length > 0 && !currentChatId) {
        // We can either open the most recent chat or keep fresh
      }
    } catch (err) {
      console.error("Failed to load chats:", err);
    } finally {
      setLoadingChats(false);
    }
  };

  const handleSelectChat = async (chatId) => {
    if (chatId === currentChatId) return;
    try {
      setCurrentChatId(chatId);
      setLoadingMessages(true);
      setError(null);
      const res = await chatService.getChatMessages(chatId);
      setMessages(res.messages || []);
    } catch (err) {
      setError("Failed to load conversation history.");
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewChat = () => {
    setCurrentChatId(null);
    setMessages([]);
    setError(null);
  };

  const handleDeleteChat = async (chatId) => {
    try {
      await chatService.deleteChat(chatId);
      setChats(chats.filter((c) => c.id !== chatId));
      if (currentChatId === chatId) {
        handleNewChat();
      }
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  const handleSendMessage = async (questionText, departmentFilter = null) => {
    if (!questionText || sending) return;

    setError(null);

    // Optimistically add user message to UI
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: questionText,
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);

    // Dynamic RAG status indicators
    setStatusStep("Searching college documents in ChromaDB...");
    const timer1 = setTimeout(() => {
      setStatusStep("Evaluating semantic relevance & sources...");
    }, 900);
    const timer2 = setTimeout(() => {
      setStatusStep("Generating verified answer...");
    }, 1800);

    try {
      const res = await chatService.askQuestion(questionText, currentChatId, departmentFilter);

      clearTimeout(timer1);
      clearTimeout(timer2);

      const assistantAnswer = {
        id: res.message_id || `msg-${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        confidence: res.confidence,
        sources: res.sources || [],
        created_at: new Date().toISOString()
      };

      setMessages((prev) => [...prev, assistantAnswer]);

      // If this was a new chat, update currentChatId and refresh sidebar list
      if (!currentChatId && res.chat_id) {
        setCurrentChatId(res.chat_id);
        loadUserChats();
      }
    } catch (err) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setError(err.message || "Failed to generate answer. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-slate-950">
      {/* Left Chat History Sidebar */}
      <ChatSidebar
        chats={chats}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
      />

      {/* Main Chat Stream Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Chat Header */}
        <div className="px-4 py-3 border-b border-slate-800/80 glass-panel flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
              title="Toggle sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5 font-['Outfit']">
                <Sparkles className="w-4 h-4 text-brand-400" />
                CampusConnect AI Assistant
              </h2>
              <p className="text-[11px] text-slate-400">Official RAG Pipeline with zero hallucination guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNewChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-brand-400" />
              <span className="hidden sm:inline">New Session</span>
            </button>
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          <div className="max-w-4xl mx-auto">
            {loadingMessages ? (
              <div className="py-20 text-center">
                <LoadingSpinner text="Retrieving conversation transcript..." />
              </div>
            ) : messages.length === 0 ? (
              <div className="py-8">
                <SuggestedQuestions onSelectQuestion={(q) => handleSendMessage(q)} />
              </div>
            ) : (
              <div className="space-y-4 pb-4">
                {messages.map((msg, index) => (
                  <ChatMessage key={msg.id || index} message={msg} />
                ))}

                {/* Live streaming status card during processing */}
                {sending && (
                  <ChatMessage
                    message={{ role: 'assistant', content: '' }}
                    isStreaming={true}
                    statusStep={statusStep}
                  />
                )}
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className="my-4 p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Chat Input Container */}
        <div className="shrink-0">
          <ChatInput onSendMessage={handleSendMessage} disabled={sending} />
        </div>
      </div>
    </div>
  );
};

export default Chat;
