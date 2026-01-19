// @ts-nocheck
import React from 'react';
import { TrendingUp } from 'lucide-react';

const GrowthStatusCard = ({ current, prev, year }) => {
  const isGrowth = (current || 0) >= (prev || 0);
  return (
    <div className={`p-7 rounded-[2.5rem] shadow-lg flex flex-col justify-between border ${isGrowth ? 'bg-indigo-600 border-indigo-500' : 'bg-rose-600 border-rose-500'} text-white`}>
      <h3 className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-4">Strategic Status</h3>
      <div className="space-y-1"><p className="text-2xl font-black tracking-tighter uppercase">{isGrowth ? 'Positive' : 'Lagging'}</p><p className="text-xs font-bold opacity-80">{String(year)} vs LY</p></div>
      <div className="mt-6 flex items-center gap-3"><div className="p-2 bg-white/20 rounded-lg"><TrendingUp size={20} className={!isGrowth ? 'rotate-180' : ''} /></div><p className="text-[11px] font-bold leading-tight">Sync vs Seasonality.</p></div>
    </div>
  );
};

export default GrowthStatusCard;