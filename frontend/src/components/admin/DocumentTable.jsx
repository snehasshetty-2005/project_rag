import React, { useState } from 'react';
import { FileText, RefreshCw, Trash2, CheckCircle2, AlertCircle, Clock, Building2, Tag } from 'lucide-react';

const DocumentTable = ({
  documents = [],
  onDelete,
  onReprocess,
  loading = false
}) => {
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const handleDelete = async (docId) => {
    if (window.confirm("Are you sure you want to delete this document and remove its embeddings from ChromaDB?")) {
      try {
        setActionLoadingId(docId);
        await onDelete(docId);
      } finally {
        setActionLoadingId(null);
      }
    }
  };

  const handleReprocess = async (docId) => {
    try {
      setActionLoadingId(docId);
      await onReprocess(docId);
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'processed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" /> Processed
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
            <Clock className="w-3 h-3" /> Processing
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertCircle className="w-3 h-3" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-400">
            {status}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12 text-slate-400 text-sm glass-panel rounded-2xl border border-slate-800">
        Loading document repository...
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-12 glass-panel rounded-2xl border border-slate-800 text-slate-400">
        <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
        <p className="font-semibold text-slate-300">No documents uploaded yet</p>
        <p className="text-xs text-slate-400 mt-1">Upload official college PDFs to start indexing into ChromaDB.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
            <tr>
              <th className="px-5 py-3.5">Document Name</th>
              <th className="px-4 py-3.5">Department</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Upload Date</th>
              <th className="px-4 py-3.5 text-center">Pages / Chunks</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {documents.map((doc) => {
              const isActionLoading = actionLoadingId === doc.id;
              return (
                <tr key={doc.id} className="hover:bg-slate-900/40 transition-colors">
                  {/* Document Name */}
                  <td className="px-5 py-3.5 font-medium text-slate-200">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center shrink-0">
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate max-w-[200px]" title={doc.title}>
                          {doc.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[200px]" title={doc.filename}>
                          {doc.filename}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Department */}
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      {doc.department || 'General'}
                    </span>
                  </td>

                  {/* Category */}
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Tag className="w-3 h-3 text-slate-400" />
                      {doc.category || 'General'}
                    </span>
                  </td>

                  {/* Upload Date */}
                  <td className="px-4 py-3.5 text-slate-400">
                    {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : 'N/A'}
                  </td>

                  {/* Pages / Chunks */}
                  <td className="px-4 py-3.5 text-center">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono text-[11px]">
                      {doc.total_pages}p / {doc.total_chunks}c
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5">
                    {getStatusBadge(doc.status)}
                    {doc.error_message && (
                      <div className="text-[10px] text-rose-400 mt-1 max-w-[150px] truncate" title={doc.error_message}>
                        {doc.error_message}
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleReprocess(doc.id)}
                        disabled={isActionLoading}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-300 hover:bg-brand-500/10 border border-transparent hover:border-brand-500/20 transition-all"
                        title="Reprocess PDF into Chunks & Embeddings"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isActionLoading ? 'animate-spin' : ''}`} />
                      </button>

                      <button
                        onClick={() => handleDelete(doc.id)}
                        disabled={isActionLoading}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DocumentTable;
