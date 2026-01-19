// @ts-nocheck
import React from 'react';
import { TrendingUp } from 'lucide-react';
import { parseAmount } from '../utils/helpers.ts';

const KPICard = ({ title, value, icon, color, trend, gaugeValue, action, subtitleContent }) => {
  const themes = {
    indigo: 'stroke-indigo-600 text-indigo-600',
    emerald: 'stroke-emerald-600 text-emerald-600',
    amber: 'stroke-amber-500 text-amber-500',
    purple: 'stroke-purple-600 text-purple-600',
    rose: 'stroke-rose-600 text-rose-600'
  };
  const iconBg = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-500 text-white',
    purple: 'bg-purple-50 text-purple-600',
    rose: 'bg-rose-50 text-rose-600'
  };
  const isGauge = gaugeValue !== undefined;
  const safeGauge = Math.max(0, Math.min(100, parseAmount(gaugeValue)));
  return (
    <div className="bg-white p-4 md:p-6 lg:p-7 rounded-2xl md:rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:scale-105 transition-all duration-300 relative group overflow-hidden h-full flex flex-col">
      {isGauge ? (
        <div className="flex flex-col items-center justify-center w-full pt-4 md:pt-6 pb-2">
          <div className="relative" style={{ width: 110, height: 55 }}>
            <svg height={55} width={110} className="overflow-visible">
              <circle stroke="#f1f5f9" fill="transparent" strokeWidth={10} strokeDasharray="157 314" r={50} cx={55} cy={55} style={{ transform: 'rotate(-180deg)', transformOrigin: 'center' }} />
              <circle className={themes[color]} stroke="currentColor" fill="transparent" strokeWidth={10} strokeDasharray="157 314" style={{ strokeDashoffset: 157 - (safeGauge / 100) * 157, transform: 'rotate(-180deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 0.8s ease-out' }} strokeLinecap="round" r={50} cx={55} cy={55} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
                <span className="text-xl md:text-2xl font-black text-slate-900">{Math.round(safeGauge)}%</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter text-center">Metric</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex justify-between items-start mb-4 md:mb-6">
          <div className={`p-3 md:p-4 rounded-xl md:rounded-2xl ${iconBg[color]} shadow-xl transition-transform duration-300 group-hover:rotate-12 flex items-center justify-center`}>
            {icon && React.isValidElement(icon) ? React.cloneElement(icon, { size: 24, strokeWidth: 3 }) : null}
          </div>
          <div className="px-2 md:px-3 py-1 md:py-1.5 bg-slate-50 rounded-full text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Live</div>
        </div>
      )}
      <div className={`space-y-1 ${isGauge ? 'text-center mt-4' : ''}`}>
        <h3 className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</h3>
        <p className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter">{String(value)}</p>
        {subtitleContent && <div className="mt-2">{subtitleContent}</div>}
      </div>
      <div className="mt-auto pt-3 md:pt-5 border-t border-slate-50 flex items-center justify-between text-slate-400">
        <span className="text-[9px] md:text-[10px] font-bold italic">{String(trend || "")}</span>
        {action ? action : (!isGauge && <TrendingUp className="w-3 h-3 md:w-4 md:h-4 text-emerald-500" />)}
      </div>
    </div>
  );
};

export default KPICard;