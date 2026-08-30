import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { documentService } from '../../services/documentService';

const departments = [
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

const categories = [
  "General",
  "Admissions",
  "Academics",
  "Examinations",
  "Fees",
  "Scholarships",
  "Hostel",
  "Library",
  "Placements",
  "Events",
  "Policies"
];

const DocumentUpload = ({ onUploadComplete }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('General');
  const [category, setCategory] = useState('General');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF documents are allowed.');
        return;
      }
      setFile(selectedFile);
      setError(null);
      if (!title) {
        // Default title without .pdf extension
        setTitle(selectedFile.name.replace(/\.pdf$/i, '').replace(/_/g, ' '));
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (!droppedFile.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF documents are allowed.');
        return;
      }
      setFile(droppedFile);
      setError(null);
      if (!title) {
        setTitle(droppedFile.name.replace(/\.pdf$/i, '').replace(/_/g, ' '));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file to upload.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a document title.');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setStatusMessage("Extracting text, chunking, and embedding into ChromaDB...");

      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title.trim());
      formData.append('department', department);
      formData.append('category', category);

      const res = await documentService.uploadDocument(formData, (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setProgress(percent);
      });

      setStatusMessage("Document successfully indexed in Vector DB!");
      setFile(null);
      setTitle('');
      setProgress(0);
      if (onUploadComplete) onUploadComplete(res.data);
    } catch (err) {
      setError(err.message || 'Failed to process and index document.');
      setStatusMessage(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl">
      <div className="flex items-center gap-2 mb-4">
        <UploadCloud className="w-5 h-5 text-brand-400" />
        <h3 className="text-base font-bold text-white font-['Outfit']">Upload Official College Document</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
            file
              ? 'border-brand-500/50 bg-brand-500/5'
              : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'
          }`}
          onClick={() => document.getElementById('pdf-file-input').click()}
        >
          <input
            id="pdf-file-input"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div className="font-semibold text-slate-200 text-sm">{file.name}</div>
              <div className="text-xs text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</div>
              <span className="text-xs text-brand-400 font-medium">Click to choose a different file</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div className="text-sm font-semibold text-slate-200">
                Drag and drop your official college PDF here, or <span className="text-brand-400 underline">browse</span>
              </div>
              <div className="text-xs text-slate-400">PDF documents up to 50MB with text layer</div>
            </div>
          )}
        </div>

        {/* Metadata Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Document Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Academic Calendar 2026"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success message / Processing status */}
        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2">
            {uploading ? <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Submit button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={uploading || !file}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md ${
              uploading || !file
                ? 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
                : 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-brand-600/20 hover:scale-[1.02]'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing RAG Pipeline...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>Process & Index Document</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DocumentUpload;
