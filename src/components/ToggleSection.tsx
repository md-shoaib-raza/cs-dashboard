// @ts-nocheck
import React from 'react';

const ToggleSection = ({ label, value, onChange }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{label}</label>
    <div className="flex bg-slate-100 p-1 rounded-xl">
        <button onClick={() => onChange('No')} className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${value === 'No' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>No</button>
        <button onClick={() => onChange('Yes')} className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${value === 'Yes' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Yes</button>
    </div>
  </div>
);

export default ToggleSection;