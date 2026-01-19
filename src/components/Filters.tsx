// @ts-nocheck
import React from 'react';
import FilterSection from './FilterSection';
import ToggleSection from './ToggleSection';

const Filters = ({
  selectedYear, setSelectedYear, yearsOptions,
  selectedQuarter, setSelectedQuarter, quarterOptions,
  selectedRegion, setSelectedRegion, regionsOptions,
  selectedBU, setSelectedBU,
  isKeyOnly, setIsKeyOnly,
  activeTab,
  compSegment, setCompSegment,
  compKeyOnly, setCompKeyOnly,
  compSortOrder, setCompSortOrder
}) => (
  <section className="bg-white border-b border-slate-100 py-6 px-4 md:px-8 shadow-sm">
    <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-6">
      <FilterSection label="Financial Year" value={selectedYear} options={yearsOptions} onChange={setSelectedYear} />
      <div className="w-px h-8 bg-slate-100 hidden sm:block"></div>
      <FilterSection label="Quarter" value={selectedQuarter} options={quarterOptions} onChange={setSelectedQuarter} />
      <div className="w-px h-8 bg-slate-100 hidden sm:block"></div>
      <FilterSection label="Region" value={selectedRegion} options={regionsOptions} onChange={setSelectedRegion} />
      <div className="w-px h-8 bg-slate-100 hidden sm:block"></div>
      {(activeTab === 'dashboard' || activeTab === 'adoption') && (
        <>
          <FilterSection label="BU" value={selectedBU} options={['Both', 'DS', 'NC']} onChange={setSelectedBU} />
          <div className="w-px h-8 bg-slate-100 hidden sm:block"></div>
          <ToggleSection label="Key Only" value={isKeyOnly} onChange={setIsKeyOnly} />
        </>
      )}
      {activeTab === 'comparison' && (
        <>
          <FilterSection label="Segment" value={compSegment} options={['Both', 'DS', 'NC']} onChange={setCompSegment} />
          <div className="w-px h-8 bg-slate-100 hidden sm:block"></div>
          <ToggleSection label="Key Only" value={compKeyOnly} onChange={setCompKeyOnly} />
        </>
      )}
    </div>
  </section>
);

export default Filters;