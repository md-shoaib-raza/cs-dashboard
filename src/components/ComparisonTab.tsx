// @ts-nocheck
import React from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import FilterSection from './FilterSection';
import ToggleSection from './ToggleSection';
import ComparisonCard from './ComparisonCard';
import GrowthStatusCard from './GrowthStatusCard';
import RetentionCard from './RetentionCard';
import ChartWrapper from './ChartWrapper';
import { formatCurrency } from '../utils/helpers.ts';

const ComparisonTab = ({
  compData, compAcqMode, setCompAcqMode, compSortOrder, setCompSortOrder,
  compSegment, setCompSegment, compKeyOnly, setCompKeyOnly, selectedYear
}) => (
  <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
    <div className="bg-slate-50 border border-slate-100 rounded-[2.5rem] p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-black text-slate-900 uppercase">Comparison Filters</h3>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Customize View</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <FilterSection label="Segment" value={compSegment} options={['Both', 'DS', 'NC']} onChange={setCompSegment} />
          <ToggleSection label="Key Only" value={compKeyOnly} onChange={setCompKeyOnly} />
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Sort</label>
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button onClick={() => setCompSortOrder('DESC')} className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${compSortOrder === 'DESC' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>High to Low</button>
              <button onClick={() => setCompSortOrder('ASC')} className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${compSortOrder === 'ASC' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Low to High</button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ComparisonCard title="This Year" current={compData?.currentYear} prev={compData?.prevYear} />
        <ComparisonCard title="This Quarter" current={compData?.currentQuarter} prev={compData?.prevQuarter} />
        <GrowthStatusCard current={compData?.currentYear} prev={compData?.prevYear} year={selectedYear} />
        <RetentionCard title="Customer Retention" value={compData?.retention} subtitle="Quarterly" description="Percentage of customers retained from previous quarter." />
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <ChartWrapper title="Monthly Trend" subtitle={`Revenue by Month - ${selectedYear}`}>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={compData?.monthlyTrend}>
              <defs>
                <linearGradient id="colCurr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colPrev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{borderRadius: '16px', border: 'none'}} formatter={(val) => formatCurrency(val)} />
              <Legend iconType="circle" verticalAlign="top" align="right" />
              <Area name="Current" type="monotone" dataKey="current" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colCurr)" />
              <Area name="Previous" type="monotone" dataKey="previous" stroke="#94a3b8" strokeWidth={3} strokeDasharray="5 5" fillOpacity={1} fill="url(#colPrev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartWrapper>
      <ChartWrapper 
        title="Acquisition Split" 
        subtitle={`Basis: ${compAcqMode}`}
        headerAction={
          <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
            <button onClick={() => setCompAcqMode('Revenue')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${compAcqMode === 'Revenue' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Value</button>
            <button onClick={() => setCompAcqMode('Clients')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${compAcqMode === 'Clients' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Clients</button>
          </div>
        }
      >
        <div className="h-80 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={compData?.quarterlyAcquisition}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{borderRadius: '16px', border: 'none'}} 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    const isR = compAcqMode === 'Revenue';
                    const total = isR ? (d.NewValue + d.ExistingValue) : (d.NewClients + d.ExistingClients);
                    const n = isR ? d.NewValue : d.NewClients;
                    const e = isR ? d.ExistingValue : d.ExistingClients;
                    return (
                      <div className="bg-white p-4 shadow-xl border border-slate-100 rounded-2xl">
                        <p className="font-black text-slate-900 mb-2">{label}</p>
                        <div className="space-y-1">
                          <div className="flex justify-between gap-6"><span className="text-xs font-bold text-indigo-600">Existing:</span><span className="text-xs font-black">{isR ? formatCurrency(e) : `${e} IDs`} ({total > 0 ? ((e/total)*100).toFixed(0) : 0}%)</span></div>
                          <div className="flex justify-between gap-6"><span className="text-xs font-bold text-emerald-600">New:</span><span className="text-xs font-black">{isR ? formatCurrency(n) : `${n} IDs`} ({total > 0 ? ((n/total)*100).toFixed(0) : 0}%)</span></div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar name="Existing" dataKey={compAcqMode === 'Revenue' ? 'ExistingValue' : 'ExistingClients'} stackId="a" fill="#6366f1" barSize={40} />
              <Bar name="New" dataKey={compAcqMode === 'Revenue' ? 'NewValue' : 'NewClients'} stackId="a" fill="#10b981" radius={[8, 8, 0, 0]} barSize={40} />
              <Legend iconType="circle" verticalAlign="top" align="right" height={36}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartWrapper>
    </div>
  </div>
);

export default ComparisonTab;