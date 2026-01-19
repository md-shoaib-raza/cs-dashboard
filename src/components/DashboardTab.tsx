// @ts-nocheck
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { DollarSign, Users, Target, TrendingUp } from 'lucide-react';
import KPICard from './KPICard';
import ChartWrapper from './ChartWrapper';
import { formatCurrency } from '../utils/helpers.ts';
import { COLORS, BU_COLORS } from '../constants/config.ts';

const DashboardTab = ({ dashStats, productSplit, quarterlySplit, regionalDist, topPerformers }) => (
  <div className="w-full px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-8 md:space-y-12">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      <KPICard title="Total Revenue" value={formatCurrency(dashStats.totalRev)} icon={DollarSign} color="indigo" trend={`${formatCurrency(dashStats.newRev)} New`} />
      <KPICard title="Active Customers" value={dashStats.uniqueCustCount} icon={Users} color="emerald" trend={`${dashStats.keyCount} Key Accounts`} />
      <KPICard title="ARPU" value={formatCurrency(dashStats.arpu)} icon={Target} color="amber" trend="Per Customer" />
      <KPICard title="Key Account %" value={`${dashStats.keyPerc.toFixed(1)}%`} icon={TrendingUp} color="purple" gaugeValue={dashStats.keyPerc} />
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
      <ChartWrapper title="Revenue by Product" subtitle="Current Period">
        <div className="h-80 md:h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={productSplit} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="revenue" label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}>
                {productSplit.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </ChartWrapper>
      <ChartWrapper title="Quarterly Revenue" subtitle="Trend Analysis">
        <div className="h-80 md:h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={quarterlySplit}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="ds" stackId="a" fill={BU_COLORS.DS} />
              <Bar dataKey="nc" stackId="a" fill={BU_COLORS.NC} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartWrapper>
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
      <ChartWrapper title="Regional Distribution" subtitle="Revenue by Region">
        <div className="h-80 md:h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regionalDist} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={80} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="value" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartWrapper>
      <ChartWrapper title="Top Performers" subtitle="Highest Revenue Customers">
        <div className="h-80 md:h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topPerformers} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={120} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="value" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartWrapper>
    </div>
  </div>
);

export default DashboardTab;