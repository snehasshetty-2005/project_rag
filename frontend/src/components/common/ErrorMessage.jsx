import React from 'react';
import { AlertTriangle, XCircle, RefreshCw } from 'lucide-react';

const ErrorMessage = ({ message, onRetry, title = "Something went wrong" }) => {
  if (!message) return null;

  return (
    <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 flex items-start gap-3 my-3">
      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
      <div className="flex-1 text-sm">
        <h4 className="font-semibold text-red-300">{title}</h4>
        <p className="mt-0.5 text-red-200/90">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 transition-colors border border-red-500/30"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
