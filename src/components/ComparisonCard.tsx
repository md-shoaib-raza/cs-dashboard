// @ts-nocheck
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const ComparisonCard = ({ title, current, prev, format = (v) => v?.toLocaleString() }) => {
  const diff = (current && prev && prev !== 0) ? ((current - prev) / prev) * 100 : 0;
  const isUp = diff >= 0;
  return (
    <div className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all h-full flex flex-col justify-between">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{title}</h3>
      <div className="space-y-1">
        <p className="text-3xl font-black text-slate-900 tracking-tighter">{format(current || 0)}</p>
        <p className="text-xs font-bold text-slate-400 italic">Period LY: {format(prev || 0)}</p>
      </div>
      <div className={`mt-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black w-fit ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
        {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {Math.abs(diff).toFixed(1)}% {isUp ? 'Up' : 'Down'}
      </div>
    </div>
  );
};

export default ComparisonCard;