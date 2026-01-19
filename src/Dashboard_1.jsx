import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, Legend, AreaChart, Area, PieChart, Pie, ComposedChart, Line
} from 'recharts';
import {
  TrendingUp, Users, DollarSign, Target,
  RefreshCw, Package,
  ArrowUpRight, ArrowDownRight, BarChart3, Calendar, RotateCcw, Download, Globe, FileSpreadsheet,
  ArrowDownWideNarrow, ArrowUpNarrowWide, Activity, AlertTriangle, UserPlus, UserCheck, CreditCard,
  Zap, Box, MessageSquare, PhoneCall, Layers, CheckCircle2, LayoutGrid
} from 'lucide-react';

// Components
import FilterSection from './components/FilterSection';
import ToggleSection from './components/ToggleSection';
import KPICard from './components/KPICard';
import RetentionCard from './components/RetentionCard';
import ComparisonCard from './components/ComparisonCard';
import GrowthStatusCard from './components/GrowthStatusCard';
import ChartWrapper from './components/ChartWrapper';
import Header from './components/Header';
import Filters from './components/Filters';
import DashboardTab from './components/DashboardTab';
import AdoptionTab from './components/AdoptionTab';
import ComparisonTab from './components/ComparisonTab';

// Hooks
import { useDashboardData } from './hooks/useDashboardData';

// Utils
import { formatCurrency, parseAmount } from './utils/helpers';

// Constants
import { COLORS, BU_COLORS } from './constants/config';

/**
 * Enterprise Revenue & Adoption Dashboard v11.3
 * Updates:
 * - Adoption Tab: Integrated "Key Only" toggle to filter usage by high-value accounts (≥ ₹1L).
 * - Filter Bar: Standardized Segment and Key Only toggles across all three tabs.
 * - Logic Sync: Adoption usage now reactively filters based on Revenue-defined Key IDs.
 * - Stability: Maintained dynamic header mapping and reliable CSV export URLs.
 */

// --- Main Application ---

const App = () => {
  console.log('Dashboard App rendering');
  const { rawData, adoptionRaw, headers, loading } = useDashboardData();
  
  // Filters
  const [selectedYear, setSelectedYear] = useState('FY24');
  const [selectedQuarter, setSelectedQuarter] = useState('Complete Year');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedBU, setSelectedBU] = useState('Both');
  const [isKeyOnly, setIsKeyOnly] = useState('No');

  // View States
  const [revSplitMode, setRevSplitMode] = useState('Revenue');
  const [compAcqMode, setCompAcqMode] = useState('Revenue');
  const [compSortOrder, setCompSortOrder] = useState('DESC');
  const [compSegment, setCompSegment] = useState('Both');
  const [compKeyOnly, setCompKeyOnly] = useState('No');

  // Set default year when data loads
  useEffect(() => {
    if (rawData.length > 0) {
      const uniqueYears = Array.from(new Set(rawData.map(d => d._year))).filter(y => y).sort();
      if (uniqueYears.length > 0) setSelectedYear(uniqueYears[uniqueYears.length - 1]);
    }
  }, [rawData]);

  // Logical Helpers
  const downloadKeyAccountDetails = () => {
    const summaryMap = {};
    const filtered = rawData.filter(d => (selectedYear === 'All' || d._year === selectedYear) && (selectedQuarter === 'Complete Year' || d._quarter === selectedQuarter));
    filtered.forEach(d => {
      const cid = d._customerId;
      if (!summaryMap[cid]) summaryMap[cid] = { id: cid, name: d._customerName, region: d._region, dsRev: 0, ncRev: 0, totalRev: 0 };
      summaryMap[cid].dsRev += d.dsRevenue;
      summaryMap[cid].ncRev += d.ncRevenue;
      summaryMap[cid].totalRev += (selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue));
    });
    const rows = [["Customer ID", "Customer Name", "Region", "DoSelect Revenue", "NC Revenue", "Total Revenue"]];
    Object.values(summaryMap).sort((a, b) => b.totalRev - a.totalRev).forEach(c => rows.push([c.id, `"${c.name.replace(/"/g, '""')}"`, c.region, c.dsRev.toFixed(2), c.ncRev.toFixed(2), c.totalRev.toFixed(2)]));
    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const link = document.createElement("a"); link.setAttribute("href", encodeURI(csvContent)); link.setAttribute("download", `Key_Accounts_${selectedYear}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  // Memos
  const yearsOptions = useMemo(() => ['All', ...Array.from(new Set(rawData.map(d => d._year))).filter(y => y).sort()], [rawData]);
  const regionsOptions = useMemo(() => ['All', ...Array.from(new Set(rawData.map(d => d._region).filter(r => r))).sort()], [rawData]);
  const quarterOptions = ['Complete Year', 'Q1', 'Q2', 'Q3', 'Q4'];

  /**
   * Identifies high-value account IDs based on the threshold (₹1L)
   * used across Analytics and Adoption tabs.
   */
  const keyIdsSet = useMemo(() => {
    const idAgg = {};
    const baseData = rawData.filter(d => (selectedYear === 'All' || d._year === selectedYear) && (selectedQuarter === 'Complete Year' || d._quarter === selectedQuarter));
    baseData.forEach(d => {
        const rev = selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue);
        if (rev > 0) idAgg[d._customerId] = (idAgg[d._customerId] || 0) + rev;
    });
    return new Set(Object.entries(idAgg).filter(([_, v]) => v >= 100000).map(([id]) => id));
  }, [rawData, selectedYear, selectedQuarter, selectedBU]);

  const dashboardDisplayData = useMemo(() => {
    let filtered = rawData.filter(d => {
      const yM = selectedYear === 'All' || d._year === selectedYear;
      const qM = selectedQuarter === 'Complete Year' || d._quarter === selectedQuarter;
      const rM = selectedRegion === 'All' || d._region === selectedRegion;
      return yM && qM && rM;
    });
    if (isKeyOnly === 'Yes') filtered = filtered.filter(d => keyIdsSet.has(d._customerId));
    return { filtered };
  }, [rawData, selectedYear, selectedQuarter, selectedRegion, selectedBU, isKeyOnly, keyIdsSet]);

  const dashStats = useMemo(() => {
    const { filtered } = dashboardDisplayData;
    const availableYears = yearsOptions.filter(y => y !== 'All');
    const prevYear = availableYears[availableYears.indexOf(selectedYear) - 1] || null;
    const historySet = new Set();
    if (prevYear) rawData.forEach(d => { if (d._year === prevYear && (selectedBU === 'Both' || (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue) > 0)) historySet.add(d._customerId); });

    let tRev = filtered.reduce((s, d) => s + (selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
    const activeIds = new Set(filtered.filter(d => (selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue)) > 0).map(d => d._customerId));
    
    let nRev = 0; let eRev = 0;
    filtered.forEach(d => {
      const rev = selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue);
      if (rev > 0) {
        if (prevYear && historySet.has(d._customerId)) eRev += rev;
        else nRev += rev;
      }
    });

    const baseT = rawData.filter(d => (selectedYear === 'All' || d._year === selectedYear) && (selectedQuarter === 'Complete Year' || d._quarter === selectedQuarter) && (selectedRegion === 'All' || d._region === selectedRegion))
                         .reduce((s, d) => s + (selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
    const keyT = rawData.filter(d => (selectedYear === 'All' || d._year === selectedYear) && (selectedQuarter === 'Complete Year' || d._quarter === selectedQuarter) && (selectedRegion === 'All' || d._region === selectedRegion) && keyIdsSet.has(d._customerId))
                         .reduce((s, d) => s + (selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);

    return { totalRev: tRev, newRev: nRev, existingRev: eRev, nCount: activeIds.size - (activeIds.size - filtered.length), uniqueCustCount: activeIds.size, keyCount: keyIdsSet.size, keyPerc: baseT > 0 ? (keyT / baseT) * 100 : 0, arpu: activeIds.size > 0 ? tRev / activeIds.size : 0 };
  }, [dashboardDisplayData, rawData, selectedYear, selectedQuarter, selectedRegion, selectedBU, yearsOptions, keyIdsSet]);

  const adoptionMetrics = useMemo(() => {
    if (adoptionRaw.length === 0) return null;
    let filtered = adoptionRaw.filter(d => {
        const yM = selectedYear === 'All' || d.fy === selectedYear;
        const qM = selectedQuarter === 'Complete Year' || (d.quarter && d.quarter.includes(selectedQuarter));
        return yM && qM;
    });

    // Apply Key Only toggle to adoption
    if (isKeyOnly === 'Yes') filtered = filtered.filter(d => keyIdsSet.has(d.custId));

    const totalB = filtered.reduce((s, d) => s + d.bought, 0);
    const totalU = filtered.reduce((s, d) => s + d.used, 0);
    const prodMap = {};
    filtered.forEach(d => {
        if (!prodMap[d.product]) prodMap[d.product] = { name: d.product, used: 0, bought: 0, clients: new Set() };
        prodMap[d.product].used += d.used;
        prodMap[d.product].bought += d.bought;
        if (d.used > 0) prodMap[d.product].clients.add(d.custId);
    });
    const custMap = {};
    filtered.forEach(d => {
        if (!custMap[d.custId]) custMap[d.custId] = new Set();
        if (d.used > 0) custMap[d.custId].add(d.product);
    });
    const avgB = Object.values(custMap).length > 0 ? Object.values(custMap).reduce((a,b)=>a+b.size,0) / Object.values(custMap).length : 0;
    const riskCount = filtered.filter(d => d.bought > 0 && (d.used / d.bought) < 0.2).length;
    return { util: totalB > 0 ? (totalU / totalB) * 100 : 0, totalU, avgB, riskCount, breakdown: Object.values(prodMap).map(p => ({ ...p, util: p.bought > 0 ? (p.used / p.bought) * 100 : 0, clientCount: p.clients.size })) };
  }, [adoptionRaw, selectedYear, selectedQuarter, isKeyOnly, keyIdsSet]);

  const retentionStats = useMemo(() => {
    if (rawData.length === 0 || selectedYear === 'All') return null;
    const prevFY = yearsOptions.filter(y => y !== 'All')[yearsOptions.filter(y => y !== 'All').indexOf(selectedYear) - 1];
    if (!prevFY) return null;
    const getAgg = (year) => {
        const data = rawData.filter(d => d._year === year && (selectedQuarter === 'Complete Year' || d._quarter === selectedQuarter) && (selectedRegion === 'All' || d._region === selectedRegion));
        const map = {};
        data.forEach(d => {
            const r = selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue);
            if (r > 0) { if (!map[d._customerId]) map[d._customerId] = { rev: 0 }; map[d._customerId].rev += r; }
        });
        return map;
    };
    const pMap = getAgg(prevFY); const cMap = getAgg(selectedYear);
    const pIds = Object.keys(pMap);
    if (pIds.length === 0) return null;
    let tpRev = 0; let tcRev = 0; let grRev = 0; let rCount = 0;
    pIds.forEach(id => {
        const pRev = pMap[id].rev; const cRev = cMap[id]?.rev || 0;
        tpRev += pRev; tcRev += cRev; grRev += Math.min(pRev, cRev);
        if (cRev > 0) rCount++;
    });
    return { crr: (rCount/pIds.length)*100, nrr: (tcRev/tpRev)*100, grr: (grRev/tpRev)*100, rCount, tBase: pIds.length, tRev: tcRev, bRev: tpRev, gRev: grRev };
  }, [rawData, selectedYear, selectedQuarter, selectedRegion, selectedBU, yearsOptions]);

  const productSplit = useMemo(() => {
    const { filtered } = dashboardDisplayData;
    if (filtered.length === 0 || !headers) return [];
    let indices = selectedBU === 'DS' ? [5, 6, 7, 8, 9, 10, 11, 12, 14] : selectedBU === 'NC' ? [13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] : [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
    const grouped = {};
    indices.forEach(idx => {
      if ([11, 26, 27].includes(idx)) return; 
      const rawHeader = headers[idx] || "";
      let rawName = rawHeader.trim(); let norm = rawName.toUpperCase();
      if (norm.includes('VIDEO PROCTORING')) { norm = 'ASSESSMENT'; rawName = 'Assessment'; }
      if (norm.includes('TOTAL') || norm === 'DS' || norm === 'NC' || !norm) return;
      if (!grouped[norm]) grouped[norm] = { name: rawName, revenue: 0, customers: new Set() };
      filtered.forEach(d => {
        const val = parseAmount(d._rawValues ? d._rawValues[idx] : 0);
        if (val > 0) { grouped[norm].revenue += val; grouped[norm].customers.add(d._customerId); }
      });
    });
    return Object.values(grouped).map(p => ({ ...p, customerCount: p.customers.size, percentage: dashStats.totalRev > 0 ? (p.revenue / dashStats.totalRev) * 100 : 0 })).filter(p => p.revenue > 0).sort((a, b) => b.revenue - a.revenue);
  }, [dashboardDisplayData, selectedBU, headers, dashStats.totalRev]);

  const dashCharts = useMemo(() => {
    const { filtered } = dashboardDisplayData;
    const trajectory = ['Q1', 'Q2', 'Q3', 'Q4'].map(q => {
      const data = filtered.filter(d => d._quarter === q);
      return { name: q, ds: data.reduce((sum, d) => sum + d.dsRevenue, 0), nc: data.reduce((sum, d) => sum + d.ncRevenue, 0) };
    });
    const regAgg = {}; filtered.forEach(d => { let rev = selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue); if (rev > 0) regAgg[d._region] = (regAgg[d._region] || 0) + rev; });
    const regionalDist = Object.entries(regAgg).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    const custAgg = {}; filtered.forEach(d => { let rev = selectedBU === 'Both' ? d.grandTotal : (selectedBU === 'DS' ? d.dsRevenue : d.ncRevenue); if (rev > 0) custAgg[d._customerName] = (custAgg[d._customerName] || 0) + rev; });
    const topPerformers = Object.entries(custAgg).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);
    return { trajectory, regionalDist, topPerformers };
  }, [dashboardDisplayData, selectedBU]);

  const compData = useMemo(() => {
    if (rawData.length === 0) return null;
    const currentFY = selectedYear === 'All' ? yearsOptions[yearsOptions.length - 1] : selectedYear;
    const prevFY = yearsOptions.filter(y => y !== 'All')[yearsOptions.filter(y => y !== 'All').indexOf(currentFY) - 1] || null;

    const computeMetrics = (year) => {
        if (!year) return null;
        let data = rawData.filter(d => d._year === year);
        if (selectedQuarter !== 'Complete Year') data = data.filter(d => d._quarter === selectedQuarter);
        const rev = data.reduce((s,d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
        const clients = new Set(data.filter(d => (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)) > 0).map(d => d._customerId)).size;
        const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
        const trend = months.map((mName, idx) => {
            const mIdx = (idx + 3) % 12;
            const mRev = data.filter(d => d._date && d._date.getMonth() === mIdx).reduce((s,d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
            return { name: mName, rev: mRev };
        });
        const idSum = {}; data.forEach(d => { const r = compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue); idSum[d._customerId] = (idSum[d._customerId] || 0) + r; });
        const kIds = Object.entries(idSum).filter(([_, v]) => v >= 100000).map(([id]) => id);
        return { rev, clients, keyCount: kIds.length, arpu: clients > 0 ? rev / clients : 0, trend };
    };

    const c = computeMetrics(currentFY);
    const p = computeMetrics(prevFY);
    const combinedTrend = c?.trend.map((currMonth, idx) => ({ name: currMonth.name, current: currMonth.rev, previous: p?.trend[idx]?.rev || 0 })) || [];
    const quarterlyAcquisition = ['Q1', 'Q2', 'Q3', 'Q4'].map(q => {
        const data = rawData.filter(d => d._year === currentFY && d._quarter === q);
        let nRev = 0; let eRev = 0; const nIds = new Set(); const eIds = new Set();
        data.forEach(d => {
            const r = compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue);
            if (r > 0) {
                if (compKeyOnly === 'Yes' && r < 100000) return;
                const isExisting = prevFY && rawData.some(prev => prev._year === prevFY && prev._customerId === d._customerId);
                if (isExisting) { eRev += r; eIds.add(d._customerId); }
                else { nRev += r; nIds.add(d._customerId); }
            }
        });
        return { name: q, NewValue: nRev, ExistingValue: eRev, NewClients: nIds.size, ExistingClients: eIds.size };
    });
    const regionalGrowth = regionsOptions.filter(r => r !== 'All').map(reg => {
        const curr = rawData.filter(d => d._year === currentFY && d._region === reg).reduce((s,d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
        const prev = rawData.filter(d => d._year === prevFY && d._region === reg).reduce((s,d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
        return { name: reg, current: curr, previous: prev, growth: prev > 0 ? ((curr - prev) / prev) * 100 : curr > 0 ? 100 : 0 };
    }).sort((a, b) => compSortOrder === 'DESC' ? b.growth - a.growth : a.growth - b.growth);

    return { current: c, prev: p, trend: combinedTrend, cYear: currentFY, pYear: prevFY, quarterlyAcquisition, regionalGrowth };
  }, [rawData, selectedYear, selectedQuarter, compSegment, compKeyOnly, yearsOptions, regionsOptions, compSortOrder]);

  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4"><RefreshCw className="w-12 h-12 text-indigo-600 animate-spin" /><h2 className="text-xl font-black uppercase tracking-tight text-slate-800">Syncing Intelligence...</h2></div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <Filters selectedYear={selectedYear} setSelectedYear={setSelectedYear} yearsOptions={yearsOptions} selectedQuarter={selectedQuarter} setSelectedQuarter={setSelectedQuarter} quarterOptions={quarterOptions} selectedRegion={selectedRegion} setSelectedRegion={setSelectedRegion} regionsOptions={regionsOptions} selectedBU={selectedBU} setSelectedBU={setSelectedBU} isKeyOnly={isKeyOnly} setIsKeyOnly={setIsKeyOnly} activeTab={activeTab} compSegment={compSegment} setCompSegment={setCompSegment} compKeyOnly={compKeyOnly} setCompKeyOnly={setCompKeyOnly} />

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-10">
        {activeTab === 'dashboard' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <KPICard title="Revenue Volume" value={formatCurrency(dashStats.totalRev)} icon={<DollarSign />} color="indigo" trend={isKeyOnly === 'Yes' ? 'Key Segment' : 'Overall'} />
              <KPICard title="Unique Clients" value={dashStats.uniqueCustCount.toLocaleString()} icon={<Users />} color="emerald" trend="Active Accounts" />
              <KPICard title="Avg Ticket Size" value={formatCurrency(dashStats.arpu)} icon={<Target />} color="amber" trend="Per Account" />
              <KPICard title="Concentration" value={dashStats.keyCount.toLocaleString()} color="purple" trend="IDs ≥ ₹1L Revenue" gaugeValue={dashStats.keyPerc} action={<button onClick={downloadKeyAccountDetails} className="flex items-center gap-1.5 p-2 hover:bg-purple-50 rounded-xl text-purple-600 transition-colors text-[10px] font-black uppercase"><FileSpreadsheet size={14} />Export</button>} />
            </div>

            <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8"><div className="flex items-center gap-2 text-indigo-600"><RotateCcw className="w-5 h-5" /><h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Retention Insights (PTD)</h3></div></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <RetentionCard title="CRR" value={retentionStats?.crr} details={`(${retentionStats?.rCount || 0} of ${retentionStats?.tBase || 0} companies)`} subtitle="Account Loyalty" description="Percentage of unique clients retained." />
                    <RetentionCard title="NRR" value={retentionStats?.nrr} details={`(${formatCurrency(retentionStats?.tRev)} of ${formatCurrency(retentionStats?.bRev)} base)`} subtitle="Growth Ratio" description="Revenue including expansions." />
                    <RetentionCard title="GRR" value={retentionStats?.grr} details={`(${formatCurrency(retentionStats?.gRev)} of ${formatCurrency(retentionStats?.bRev)} base)`} subtitle="Core Stability" description="Baseline revenue kept, excluding all upsells." />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <ChartWrapper title="Revenue Trajectory" subtitle="Trend Performance">
                <div className="h-80 w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dashCharts.trajectory}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={formatCurrency} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '16px', border: 'none'}} formatter={(v) => formatCurrency(v)} />
                      <Bar name="DoSelect" dataKey="ds" stackId="a" fill={BU_COLORS.DS} barSize={50} />
                      <Bar name="NC" dataKey="nc" stackId="a" fill={BU_COLORS.NC} radius={[8, 8, 0, 0]} barSize={50} />
                      <Legend iconType="circle" verticalAlign="top" align="right" height={36}/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartWrapper>
              
              <ChartWrapper title="Product Mix" subtitle="Revenue split by category">
                <div className="space-y-3 mt-4 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                  {productSplit.map((prod, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group transition-all hover:border-indigo-300">
                      <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors"><Package size={18} /></div><div><h4 className="font-bold text-slate-800 text-sm">{prod.name}</h4><p className="text-[11px] font-bold text-slate-400">{prod.customerCount} Active Clients</p></div></div>
                      <div className="text-right"><div className="font-black text-slate-900">{formatCurrency(prod.revenue)}</div><div className="text-[10px] font-black text-indigo-500 uppercase">({prod.percentage.toFixed(1)}%)</div></div>
                    </div>
                  ))}
                </div>
              </ChartWrapper>

              <ChartWrapper title="Top Performers" subtitle="Highest revenue accounts">
                <div className="space-y-4 mt-4">
                  {dashCharts.topPerformers.map((cust, i) => (
                    <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group">
                      <div className="flex items-center gap-5"><div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center font-black text-slate-400 border border-slate-200 group-hover:text-indigo-600">{i + 1}</div><div><h4 className="font-bold text-slate-800 line-clamp-1">{cust.name}</h4><p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Enterprise Partner</p></div></div>
                      <div className="text-right font-black text-slate-900">{formatCurrency(cust.value)}</div>
                    </div>
                  ))}
                </div>
              </ChartWrapper>

              {selectedRegion === 'All' && (
                <ChartWrapper title="Regional Breakdown" subtitle="Revenue split by market">
                    <div className="space-y-4 mt-6 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                    {dashCharts.regionalDist.map((reg, i) => {
                        const perc = dashStats.totalRev > 0 ? (reg.value / dashStats.totalRev) * 100 : 0;
                        return (
                        <div key={i}>
                            <div className="flex justify-between items-end mb-1.5 px-1"><span className="text-sm font-bold text-slate-700">{reg.name}</span><span className="text-sm font-black text-slate-900">{formatCurrency(reg.value)} <span className="text-[10px] text-slate-400">({perc.toFixed(1)}%)</span></span></div>
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full transition-all duration-1000" style={{ width: `${perc}%`, backgroundColor: COLORS[i % COLORS.length] }} /></div>
                        </div>
                        );
                    })}
                    </div>
                </ChartWrapper>
              )}
            </div>
          </>
        ) : activeTab === 'adoption' ? (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <KPICard title="Value Realization" value={`${(adoptionMetrics?.util || 0).toFixed(1)}%`} color="emerald" trend={isKeyOnly === 'Yes' ? 'Key Only Usage' : 'Aggregate Usage'} gaugeValue={adoptionMetrics?.util} />
              <KPICard title="Units Consumed" value={(adoptionMetrics?.totalU || 0).toLocaleString()} icon={<Zap />} color="amber" trend="Cumulative Usage" />
              <KPICard title="Density" value={`${(adoptionMetrics?.avgB || 0).toFixed(1)}`} icon={<Layers />} color="indigo" trend="Avg Products / Account" />
              <KPICard title="Shelfware Risk" value={(adoptionMetrics?.riskCount || 0).toLocaleString()} icon={<AlertTriangle />} color="rose" trend="Orders < 20% Usage" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <ChartWrapper title="Utilization by Product" subtitle="Efficiency comparison per category">
                    <div className="h-80 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={adoptionMetrics?.breakdown} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '16px', border: 'none'}} />
                                <Bar dataKey="util" fill="#6366f1" radius={[0, 8, 8, 0]} barSize={30}>
                                    {adoptionMetrics?.breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartWrapper>

                <ChartWrapper title="Adoption Footprint" subtitle="Product-wise active company count">
                    <div className="space-y-4 mt-4 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                        {adoptionMetrics?.breakdown.map((p, i) => (
                            <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-300 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white rounded-xl shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors"><Box size={20} /></div>
                                    <div><h4 className="font-bold text-slate-800">{p.name}</h4><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.bought.toLocaleString()} Units Contracted</p></div>
                                </div>
                                <div className="text-right">
                                    <div className="font-black text-slate-900">{p.clientCount} Active Accounts</div>
                                    <div className="text-[10px] font-black text-emerald-500 uppercase">{p.util.toFixed(0)}% Realized</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </ChartWrapper>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <ComparisonCard title="Segment Revenue" current={compData?.current?.rev} prev={compData?.prev?.rev} format={formatCurrency} />
              <ComparisonCard title="Active Clients" current={compData?.current?.clients} prev={compData?.prev?.clients} />
              <ComparisonCard title="Avg Ticket Size" current={compData?.current?.arpu} prev={compData?.prev?.arpu} format={formatCurrency} />
              <ComparisonCard title="Key Concentration" current={compData?.current?.keyCount} prev={compData?.prev?.keyCount} />
              <GrowthStatusCard current={compData?.current?.rev} prev={compData?.prev?.rev} year={compData?.cYear} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <ChartWrapper title="Trend Sync Analysis" subtitle={`${compData?.cYear} vs ${compData?.pYear} (Monthly)`}>
                    <div className="h-80 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={compData?.trend}>
                                <defs>
                                    <linearGradient id="colCurr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient>
                                    <linearGradient id="colPrev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1}/><stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/></linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} tickFormatter={formatCurrency} />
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
        )}
      </main>
      <style dangerouslySetInnerHTML={{ __html: `.custom-scrollbar::-webkit-scrollbar { width: 6px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; } .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }`}} />
    </div>
  );
};

export default App;