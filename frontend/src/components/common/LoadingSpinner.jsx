import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = "Loading...", size = "default", fullScreen = false }) => {
  const sizeClasses = {
    small: "w-4 h-4",
    default: "w-8 h-8",
    large: "w-12 h-12"
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="relative">
        <Loader2 className={`${sizeClasses[size] || sizeClasses.default} animate-spin text-brand-500`} />
        <div className="absolute inset-0 rounded-full blur-sm bg-brand-500/20 -z-10 animate-pulse"></div>
      </div>
      {text && <p className="text-sm font-medium text-slate-300 animate-pulse">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
