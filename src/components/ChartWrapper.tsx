// @ts-nocheck
import React from 'react';

const ChartWrapper = ({ title, subtitle, children, headerAction }) => (
  <div className="bg-white p-6 md:p-8 lg:p-10 rounded-2xl md:rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden h-full flex flex-col">
    <div className="mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div>
        <h3 className="text-lg md:text-xl font-black text-slate-900 tracking-tight uppercase leading-none mb-2">{title}</h3>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{subtitle}</p>
      </div>
      {headerAction && <div className="flex-shrink-0">{headerAction}</div>}
    </div>
    <div className="flex-1 min-h-0">{children}</div>
  </div>
);

export default ChartWrapper;