// @ts-nocheck
import React from 'react';
import { BarChart3 } from 'lucide-react';

const Header = ({ activeTab, setActiveTab }) => (
  <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 sticky top-0 z-50 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg text-white"><BarChart3 /></div>
      <div><h1 className="text-2xl font-black uppercase">Revenue Command</h1><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise Engine v11.3</p></div>
    </div>
    <div className="flex items-center gap-4">
        <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner">
            <button onClick={() => setActiveTab('dashboard')} className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>Analytics</button>
            <button onClick={() => setActiveTab('adoption')} className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'adoption' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>Adoption</button>
            <button onClick={() => setActiveTab('comparison')} className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'comparison' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>Comparisons</button>
        </div>
    </div>
  </header>
);

export default Header;