import React from 'react';
import { ShieldCheck, ShieldAlert, AlertCircle } from 'lucide-react';

const ConfidenceBadge = ({ confidence = 'high' }) => {
  const level = confidence?.toLowerCase() || 'medium';

  const config = {
    high: {
      label: 'High Confidence',
      description: 'Strongly supported by official college documents',
      color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      icon: ShieldCheck,
    },
    medium: {
      label: 'Medium Confidence',
      description: 'Partially supported by college documents',
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      icon: ShieldAlert,
    },
    low: {
      label: 'Low Relevance / Unknown',
      description: 'Weak support or missing knowledge in database',
      color: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      icon: AlertCircle,
    }
  };

  const current = config[level] || config.medium;
  const Icon = current.icon;

  return (
    <div
      title={current.description}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${current.color} shadow-sm backdrop-blur-sm`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{current.label}</span>
    </div>
  );
};

export default ConfidenceBadge;
