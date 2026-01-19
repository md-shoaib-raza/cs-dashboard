// @ts-nocheck
import React from 'react';
import { parseAmount } from '../utils/helpers.ts';

const RetentionCard = ({ title, value, subtitle, description, details }) => {
    const displayVal = (value !== undefined && value !== null) ? parseAmount(value).toFixed(1) : '0';
    const isHealthy = parseFloat(displayVal) >= 90;
    return (
        <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col justify-between h-full">
            <div className="mb-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</h4>
                <p className="text-xs font-bold text-slate-500">{subtitle}</p>
            </div>
            <div className="mb-4">
                <div className="flex items-end gap-3 mb-1">
                    <span className={`text-4xl font-black tracking-tighter ${isHealthy ? 'text-emerald-600' : 'text-amber-600'}`}>{displayVal}%</span>
                    <div className={`mb-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${isHealthy ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{isHealthy ? 'Healthy' : 'Monitor'}</div>
                </div>
                {details && <p className="text-[10px] font-black text-slate-500 uppercase italic opacity-70">{String(details)}</p>}
            </div>
            <p className="text-[10px] font-medium text-slate-400 leading-tight">{description}</p>
        </div>
    );
};

export default RetentionCard;