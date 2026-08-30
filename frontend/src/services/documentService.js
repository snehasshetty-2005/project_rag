import api from './api';

export const documentService = {
  async uploadDocument(formData, onUploadProgress) {
    const res = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return res.data;
  },

  async getDocuments(department = null, category = null) {
    const params = {};
    if (department && department !== 'all') params.department = department;
    if (category && category !== 'all') params.category = category;
    const res = await api.get('/documents', { params });
    return res.data;
  },

  async getDocument(docId) {
    const res = await api.get(`/documents/${docId}`);
    return res.data;
  },

  async deleteDocument(docId) {
    const res = await api.delete(`/documents/${docId}`);
    return res.data;
  },

  async reprocessDocument(docId) {
    const res = await api.post(`/documents/${docId}/reprocess`);
    return res.data;
  }
};
