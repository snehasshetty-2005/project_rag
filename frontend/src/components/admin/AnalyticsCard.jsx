import React from 'react';

const AnalyticsCard = ({ title, value, subtitle, icon: Icon, color = "brand", trend }) => {
  const colorMap = {
    brand: "from-brand-500/10 to-indigo-500/10 text-brand-400 border-brand-500/20",
    purple: "from-purple-500/10 to-fuchsia-500/10 text-purple-400 border-purple-500/20",
    blue: "from-blue-500/10 to-cyan-500/10 text-blue-400 border-blue-500/20",
    emerald: "from-emerald-500/10 to-teal-500/10 text-emerald-400 border-emerald-500/20",
    amber: "from-amber-500/10 to-orange-500/10 text-amber-400 border-amber-500/20",
    rose: "from-rose-500/10 to-pink-500/10 text-rose-400 border-rose-500/20",
  };

  const currentStyle = colorMap[color] || colorMap.brand;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all hover:scale-[1.01]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${currentStyle} flex items-center justify-center border shadow-sm`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-3xl font-extrabold text-white font-['Outfit'] tracking-tight">
          {value}
        </div>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-xs">
          <span className={trend.positive ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
            {trend.value}
          </span>
          <span className="text-slate-400">{trend.label}</span>
        </div>
      )}
    </div>
  );
};

export default AnalyticsCard;
