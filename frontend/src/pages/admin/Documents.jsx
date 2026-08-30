import React, { useState, useEffect } from 'react';
import { FileText, Filter, Plus, RefreshCw } from 'lucide-react';
import Sidebar from '../../components/common/Sidebar';
import DocumentUpload from '../../components/admin/DocumentUpload';
import DocumentTable from '../../components/admin/DocumentTable';
import { documentService } from '../../services/documentService';

const departments = [
  "All",
  "General",
  "Academics",
  "Administration",
  "Computer Science",
  "Electronics",
  "Mechanical",
  "Civil",
  "Library",
  "Hostel",
  "Placement Cell",
  "Examination Cell"
];

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('All');
  const [showUploadModal, setShowUploadModal] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, [selectedDept]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await documentService.getDocuments(selectedDept.toLowerCase());
      setDocuments(res || []);
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadComplete = (newDoc) => {
    fetchDocuments();
  };

  const handleDelete = async (docId) => {
    await documentService.deleteDocument(docId);
    setDocuments(documents.filter((d) => d.id !== docId));
  };

  const handleReprocess = async (docId) => {
    const updated = await documentService.reprocessDocument(docId);
    setDocuments(documents.map((d) => (d.id === docId ? { ...d, ...updated } : d)));
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-950">
      <Sidebar type="admin" />

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-2.5">
              <FileText className="w-7 h-7 text-blue-400" />
              Document Knowledge Base
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Upload, reprocess, and organize official PDF sources indexed into ChromaDB.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchDocuments}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Refresh Document List"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="space-y-8">
          {/* Upload Card */}
          <DocumentUpload onUploadComplete={handleUploadComplete} />

          {/* Document Table Section */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-white font-['Outfit']">
                Indexed Documents ({documents.length})
              </h3>

              {/* Department Filter */}
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Filter className="w-3.5 h-3.5 text-brand-400" />
                <span>Filter Department:</span>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DocumentTable
              documents={documents}
              onDelete={handleDelete}
              onReprocess={handleReprocess}
              loading={loading}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Documents;
