import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Wallet,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  PieChart as PieIcon,
  BarChart3,
} from 'lucide-react';

const CATEGORY_COLORS = {
  Sightseeing: '#10b981', // emerald
  'Food & Dining': '#f59e0b', // amber
  Flight: '#0284c7', // sky
  Transport: '#6366f1', // indigo
  Lodging: '#a855f7', // purple
  Activity: '#3b82f6', // blue
  Shopping: '#ec4899', // pink
  Other: '#64748b', // slate
};

export const BudgetTracker = ({ budgetData, currency = 'USD' }) => {
  if (!budgetData) return null;

  const {
    totalBudget = 0,
    totalSpent = 0,
    remainingBudget = 0,
    percentageUsed = 0,
    isOverBudget = false,
    overBudgetAmount = 0,
    categoryBreakdown = [],
    dailyBreakdown = [],
  } = budgetData;

  const pieData = categoryBreakdown.map((item) => ({
    name: item.category,
    value: item.amount,
    percentage: item.percentage,
    color: CATEGORY_COLORS[item.category] || '#64748b',
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-slate-900 text-white px-3 py-2 rounded-xl text-xs shadow-xl">
          <p className="font-bold">{data.name}</p>
          <p className="text-slate-300">
            {currency} {Number(data.value).toLocaleString()} ({data.payload.percentage || 0}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* 4 Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Budget */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Budget</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
              {currency} {Number(totalBudget).toLocaleString()}
            </h3>
          </div>
        </div>

        {/* Total Spent */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Planned Expenses</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
              {currency} {Number(totalSpent).toLocaleString()}
            </h3>
          </div>
        </div>

        {/* Remaining */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div
            className={`p-3 rounded-xl ${
              isOverBudget ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {isOverBudget ? <AlertCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isOverBudget ? 'Over Budget' : 'Remaining Budget'}
            </p>
            <h3
              className={`text-xl font-extrabold mt-0.5 ${
                isOverBudget ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {currency}{' '}
              {isOverBudget
                ? Number(overBudgetAmount).toLocaleString()
                : Number(remainingBudget).toLocaleString()}
            </h3>
          </div>
        </div>

        {/* Budget Usage % */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Budget Used
            </span>
            <span
              className={`text-sm font-extrabold ${
                isOverBudget ? 'text-rose-600' : 'text-brand-600'
              }`}
            >
              {percentageUsed}%
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                isOverBudget ? 'bg-rose-500' : 'bg-brand-500'
              }`}
              style={{ width: `${Math.min(100, percentageUsed)}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            {totalBudget > 0
              ? `${Math.max(0, 100 - percentageUsed)}% left to allocate`
              : 'Set a trip budget to track utilization'}
          </p>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown (Donut Chart) */}
        <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <PieIcon className="w-5 h-5 text-brand-600" />
            <h4 className="font-bold text-slate-800 text-base">Expense Breakdown by Category</h4>
          </div>

          {pieData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
              <p>No activity costs logged yet.</p>
              <p className="text-xs text-slate-300 mt-1">Add activities with costs to see breakdown.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category Badges Legend */}
          {pieData.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
              {pieData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-50 text-xs text-slate-700"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span className="font-medium">{item.name}:</span>
                  <span className="font-bold text-slate-900">
                    {currency} {item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Daily Spending Breakdown (Bar Chart) */}
        <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h4 className="font-bold text-slate-800 text-base">Daily Planned Spending</h4>
          </div>

          {dailyBreakdown.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
              <p>No expenses planned yet.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [`${currency} ${Number(val).toLocaleString()}`, 'Planned']}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', border: 'none' }}
                  />
                  <Bar dataKey="amount" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetTracker;
