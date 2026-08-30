import api from './api';

export const chatService = {
  async askQuestion(question, chatId = null, departmentFilter = null) {
    const res = await api.post('/chat', {
      question,
      chat_id: chatId,
      department_filter: departmentFilter
    });
    return res.data;
  },

  async createNewChat(title = 'New Conversation') {
    const res = await api.post('/chat/new', { title });
    return res.data;
  },

  async getChats() {
    const res = await api.get('/chat');
    return res.data;
  },

  async getChatMessages(chatId) {
    const res = await api.get(`/chat/${chatId}`);
    return res.data;
  },

  async deleteChat(chatId) {
    const res = await api.delete(`/chat/${chatId}`);
    return res.data;
  },

  async submitFeedback(messageId, rating, comment = null) {
    const res = await api.post('/feedback', {
      message_id: messageId,
      rating,
      comment
    });
    return res.data;
  }
};
