import api from './api';

export const analyticsService = {
  async getOverview() {
    const res = await api.get('/analytics/overview');
    return res.data;
  },

  async getPopularQuestions(limit = 10) {
    const res = await api.get('/analytics/popular-questions', { params: { limit } });
    return res.data;
  },

  async getUnansweredQuestions(status = null, limit = 50) {
    const params = { limit };
    if (status) params.status = status;
    const res = await api.get('/analytics/unanswered-questions', { params });
    return res.data;
  },

  async updateUnansweredStatus(questionId, status) {
    const res = await api.patch(`/analytics/unanswered-questions/${questionId}`, { status });
    return res.data;
  },

  async getFeedback(limit = 50) {
    const res = await api.get('/analytics/feedback', { params: { limit } });
    return res.data;
  },

  async getKnowledgeGaps() {
    const res = await api.get('/analytics/knowledge-gaps');
    return res.data;
  }
};
