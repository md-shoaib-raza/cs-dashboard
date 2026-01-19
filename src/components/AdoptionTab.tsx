// @ts-nocheck
import React from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Box, AlertTriangle, UserCheck } from 'lucide-react';
import KPICard from './KPICard';
import ChartWrapper from './ChartWrapper';

const AdoptionTab = ({ adoptionMetrics, dashStats }) => (
  <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <KPICard title="Overall Utilization" value={`${adoptionMetrics.util.toFixed(1)}%`} icon={Activity} color="indigo" trend={`${adoptionMetrics.totalU} Total Uses`} />
      <KPICard title="Avg Products/Customer" value={adoptionMetrics.avgB.toFixed(1)} icon={Box} color="emerald" trend="Per Active User" />
      <KPICard title="Risk Accounts" value={adoptionMetrics.riskCount} icon={AlertTriangle} color="amber" trend="<20% Utilization" />
      <KPICard title="Active Customers" value={dashStats.uniqueCustCount} icon={UserCheck} color="purple" trend="With Usage Data" />
    </div>
    <ChartWrapper title="Product Adoption" subtitle="Usage vs Purchase">
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={adoptionMetrics.breakdown}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const d = payload[0].payload;
                return (
                  <div className="bg-white p-4 shadow-xl border border-slate-100 rounded-2xl">
                    <p className="font-black text-slate-900 mb-2">{label}</p>
                    <div className="space-y-1">
                      <div className="flex justify-between gap-6"><span className="text-xs font-bold text-indigo-600">Bought:</span><span className="text-xs font-black">{d.bought}</span></div>
                      <div className="flex justify-between gap-6"><span className="text-xs font-bold text-emerald-600">Used:</span><span className="text-xs font-black">{d.used} ({d.util.toFixed(1)}%)</span></div>
                      <div className="flex justify-between gap-6"><span className="text-xs font-bold text-purple-600">Clients:</span><span className="text-xs font-black">{d.clientCount}</span></div>
                    </div>
                  </div>
                );
              }
              return null;
            }} />
            <Bar yAxisId="left" dataKey="bought" fill="#6366f1" name="Bought" />
            <Bar yAxisId="left" dataKey="used" fill="#10b981" name="Used" />
            <Line yAxisId="right" type="monotone" dataKey="util" stroke="#f59e0b" strokeWidth={3} name="Utilization %" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartWrapper>
  </div>
);

export default AdoptionTab;