// @ts-nocheck
import React, { useState, useMemo } from 'react';
import Header from './components/Header.tsx';
import Filters from './components/Filters.tsx';
import DashboardTab from './components/DashboardTab.tsx';
import AdoptionTab from './components/AdoptionTab.tsx';
import ComparisonTab from './components/ComparisonTab.tsx';
import { useDashboardData } from './hooks/useDashboardData';
import { formatCurrency, parseAmount } from './utils/helpers';
import { COLORS, BU_COLORS } from './constants/config';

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

  // Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Memos
  const yearsOptions = useMemo(() => ['All', ...Array.from(new Set(rawData.map(d => d._year))).filter(y => y).sort()], [rawData]);
  const regionsOptions = useMemo(() => ['All', ...Array.from(new Set(rawData.map(d => d._region).filter(r => r))).sort()], [rawData]);
  const quarterOptions = ['Complete Year', 'Q1', 'Q2', 'Q3', 'Q4'];

  // Key IDs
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

    if (isKeyOnly === 'Yes') filtered = filtered.filter(d => keyIdsSet.has(d.custId));

    const totalB = filtered.reduce((s, d) => s + d.bought, 0);
    const totalU = filtered.reduce((s, d) => s + d.used, 0);

    const prodMap = {};
    const custMap = {};

    filtered.forEach(d => {
      if (!prodMap[d.product]) prodMap[d.product] = { name: d.product, used: 0, bought: 0, clients: new Set() };
      prodMap[d.product].used += d.used;
      prodMap[d.product].bought += d.bought;
      if (d.used > 0) prodMap[d.product].clients.add(d.custId);

      if (!custMap[d.custId]) custMap[d.custId] = new Set();
      if (d.used > 0) custMap[d.custId].add(d.product);
    });

    const avgB = Object.values(custMap).length > 0 ? Object.values(custMap).reduce((a, b) => a + b.size, 0) / Object.values(custMap).length : 0;
    const riskCount = filtered.filter(d => d.bought > 0 && (d.used / d.bought) < 0.2).length;

    return { util: totalB > 0 ? (totalU / totalB) * 100 : 0, totalU, avgB, riskCount, breakdown: Object.values(prodMap).map(p => ({ ...p, util: p.bought > 0 ? (p.used / p.bought) * 100 : 0, clientCount: p.clients.size })) };
  }, [adoptionRaw, selectedYear, selectedQuarter, isKeyOnly, keyIdsSet]);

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
      const rev = data.reduce((s, d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
      const clients = new Set(data.filter(d => (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)) > 0).map(d => d._customerId)).size;
      const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
      const trend = months.map((mName, idx) => {
        const mIdx = (idx + 3) % 12;
        const mRev = data.filter(d => d._date && d._date.getMonth() === mIdx).reduce((s, d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
        return { month: mName, current: mRev };
      });
      const idSum = {}; data.forEach(d => { const r = compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue); idSum[d._customerId] = (idSum[d._customerId] || 0) + r; });
      const kIds = Object.entries(idSum).filter(([_, v]) => v >= 100000).map(([id]) => id);
      const quarterlyAcquisition = ['Q1', 'Q2', 'Q3', 'Q4'].map(q => {
        const qData = data.filter(d => d._quarter === q);
        const existingClients = qData.filter(d => kIds.includes(d._customerId)).length;
        const existingValue = qData.filter(d => kIds.includes(d._customerId)).reduce((s, d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
        const newClients = qData.filter(d => !kIds.includes(d._customerId)).length;
        const newValue = qData.filter(d => !kIds.includes(d._customerId)).reduce((s, d) => s + (compSegment === 'Both' ? d.grandTotal : (compSegment === 'DS' ? d.dsRevenue : d.ncRevenue)), 0);
        return { name: q, ExistingClients: existingClients, ExistingValue: existingValue, NewClients: newClients, NewValue: newValue };
      });
      return { rev, clients, trend, quarterlyAcquisition };
    };

    const currentMetrics = computeMetrics(currentFY);
    const prevMetrics = computeMetrics(prevFY);

    return {
      currentYear: currentMetrics?.rev || 0,
      prevYear: prevMetrics?.rev || 0,
      currentQuarter: currentMetrics?.clients || 0,
      prevQuarter: prevMetrics?.clients || 0,
      monthlyTrend: currentMetrics?.trend || [],
      quarterlyAcquisition: currentMetrics?.quarterlyAcquisition || [],
      retention: 0 // placeholder
    };
  }, [rawData, selectedYear, selectedQuarter, compSegment, yearsOptions]);

  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4"><div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div><h2 className="text-xl font-black uppercase tracking-tight text-slate-800">Syncing Intelligence...</h2></div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans fade-in">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <Filters selectedYear={selectedYear} setSelectedYear={setSelectedYear} yearsOptions={yearsOptions} selectedQuarter={selectedQuarter} setSelectedQuarter={setSelectedQuarter} quarterOptions={quarterOptions} selectedRegion={selectedRegion} setSelectedRegion={setSelectedRegion} regionsOptions={regionsOptions} selectedBU={selectedBU} setSelectedBU={setSelectedBU} isKeyOnly={isKeyOnly} setIsKeyOnly={setIsKeyOnly} activeTab={activeTab} compSegment={compSegment} setCompSegment={setCompSegment} compKeyOnly={compKeyOnly} setCompKeyOnly={setCompKeyOnly} />
      <main className="w-full px-4 md:px-6 lg:px-8 py-6">
        <div className="space-y-8 md:space-y-12">
          {activeTab === 'dashboard' && <DashboardTab dashStats={dashStats} productSplit={productSplit} quarterlySplit={dashCharts.trajectory} regionalDist={dashCharts.regionalDist} topPerformers={dashCharts.topPerformers} />}
          {activeTab === 'adoption' && <AdoptionTab adoptionMetrics={adoptionMetrics} dashStats={dashStats} />}
          {activeTab === 'comparison' && <ComparisonTab compData={compData} compAcqMode={compAcqMode} setCompAcqMode={setCompAcqMode} compSortOrder={compSortOrder} setCompSortOrder={setCompSortOrder} compSegment={compSegment} setCompSegment={setCompSegment} compKeyOnly={compKeyOnly} setCompKeyOnly={setCompKeyOnly} selectedYear={selectedYear} />}
        </div>
      </main>
    </div>
  );
};

export default App;