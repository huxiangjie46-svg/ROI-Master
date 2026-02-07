
import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ROIProject } from '../types';
import { projectService } from '../services/projectService';

interface ComparisonProject {
  name: string;
  initialCost: number;
  monthlyRevenue: number;
  monthlyOpEx: number;
  duration: number;
}

const ComparisonPage: React.FC = () => {
  // Project A State
  const [projectA, setProjectA] = useState<ComparisonProject>({
    name: '项目 A',
    initialCost: 0,
    monthlyRevenue: 0,
    monthlyOpEx: 0,
    duration: 1
  });

  // Project B State
  const [projectB, setProjectB] = useState<ComparisonProject>({
    name: '项目 B',
    initialCost: 0,
    monthlyRevenue: 0,
    monthlyOpEx: 0,
    duration: 1
  });

  // Modal State
  const [history, setHistory] = useState<ROIProject[]>([]);
  const [importingFor, setImportingFor] = useState<'A' | 'B' | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Load history from projectService
  useEffect(() => {
    if (importingFor) {
      const loadHistory = async () => {
        setIsLoadingHistory(true);
        try {
          const data = await projectService.fetchProjects();
          setHistory(data);
        } catch (error) {
          console.error('Failed to fetch history:', error);
        } finally {
          setIsLoadingHistory(false);
        }
      };
      loadHistory();
    }
  }, [importingFor]);

  // Calculation Logic
  const calcMetrics = (p: ComparisonProject) => {
    const totalInvestment = p.initialCost + (p.monthlyOpEx * p.duration);
    const totalReturn = p.monthlyRevenue * p.duration;
    const netProfit = totalReturn - totalInvestment;
    const roi = totalInvestment > 0 ? (netProfit / totalInvestment) * 100 : 0;
    return { totalInvestment, totalReturn, netProfit, roi };
  };

  const metricsA = useMemo(() => calcMetrics(projectA), [projectA]);
  const metricsB = useMemo(() => calcMetrics(projectB), [projectB]);

  const roiDiff = metricsA.roi - metricsB.roi;
  const profitDiff = metricsA.netProfit - metricsB.netProfit;

  // Calculate tilt angle for the scale icon (-15 to 15 degrees)
  const tiltAngle = useMemo(() => {
    if (Math.abs(roiDiff) < 0.1) return 0;
    return roiDiff > 0 ? -15 : 15;
  }, [roiDiff]);

  const chartData = [
    { name: '总投资', projectA: metricsA.totalInvestment, projectB: metricsB.totalInvestment },
    { name: '总回报', projectA: metricsA.totalReturn, projectB: metricsB.totalReturn },
    { name: '净利润', projectA: metricsA.netProfit, projectB: metricsB.netProfit },
  ];

  const handleInputChange = (proj: 'A' | 'B', field: keyof ComparisonProject, value: string | number) => {
    if (field === 'name') {
      const val = value as string;
      if (proj === 'A') setProjectA(prev => ({ ...prev, name: val }));
      else setProjectB(prev => ({ ...prev, name: val }));
    } else {
      const numValue = typeof value === 'string' ? (value === '' ? 0 : parseFloat(value)) : value;
      if (proj === 'A') setProjectA(prev => ({ ...prev, [field]: numValue }));
      else setProjectB(prev => ({ ...prev, [field]: numValue }));
    }
  };

  const handleImport = (project: ROIProject) => {
    if (!importingFor) return;

    // Convert total values back to monthly for comparison page
    const dur = project.duration || 1;
    const mappedProject: ComparisonProject = {
      name: project.name,
      initialCost: project.initialCost,
      monthlyRevenue: project.revenue / dur,
      monthlyOpEx: project.monthlyCost / dur, // monthlyCost here refers to total other costs in history
      duration: dur
    };

    if (importingFor === 'A') setProjectA(mappedProject);
    else setProjectB(mappedProject);

    setImportingFor(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">项目对比分析</h1>
        <p className="text-gray-500 font-medium">输入两个项目的核心参数，即时对比财务指标差异。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-16 items-stretch">
        {/* Project A Card */}
        <div className="lg:col-span-4 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm relative transition-all hover:shadow-md flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-8 mt-2">
              <div className="flex items-center space-x-2">
                <div className="px-3 py-1 bg-orange-100 text-orange-600 font-bold text-[10px] rounded-md uppercase tracking-widest">项目 A</div>
                <button
                  onClick={() => setImportingFor('A')}
                  className="flex items-center space-x-1 px-2 py-1 bg-gray-50 hover:bg-orange-50 text-gray-400 hover:text-orange-500 rounded-md transition-colors text-[10px] font-bold uppercase tracking-wider border border-gray-100"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  <span>导入</span>
                </button>
              </div>
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-400 flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              </div>
            </div>

            <div className="mb-8">
              <input
                type="text"
                className="text-2xl font-black text-gray-900 w-full border-none p-0 focus:ring-0 bg-transparent placeholder-gray-300"
                value={projectA.name}
                placeholder="输入项目 A 名称"
                onChange={(e) => handleInputChange('A', 'name', e.target.value)}
              />
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">初始成本 (¥)</label>
                <input
                  type="number"
                  className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-orange-100 outline-none transition-all"
                  value={projectA.initialCost === 0 ? '' : projectA.initialCost}
                  placeholder="0"
                  onChange={(e) => handleInputChange('A', 'initialCost', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">预期月收入 (¥)</label>
                <input
                  type="number"
                  className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-orange-100 outline-none transition-all"
                  value={projectA.monthlyRevenue === 0 ? '' : Math.round(projectA.monthlyRevenue)}
                  placeholder="0"
                  onChange={(e) => handleInputChange('A', 'monthlyRevenue', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">月运营费</label>
                  <input
                    type="number"
                    className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-orange-100 outline-none transition-all"
                    value={projectA.monthlyOpEx === 0 ? '' : Math.round(projectA.monthlyOpEx)}
                    placeholder="0"
                    onChange={(e) => handleInputChange('A', 'monthlyOpEx', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">周期 (月)</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-orange-100 outline-none transition-all"
                    value={projectA.duration}
                    onChange={(e) => handleInputChange('A', 'duration', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex items-end justify-between pt-6 border-t border-gray-50">
            <div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">净利润</div>
              <div className={`text-3xl font-black tracking-tighter transition-colors ${metricsA.netProfit < 0 ? 'text-rose-500' : 'text-gray-900'}`}>
                ¥ {Math.round(metricsA.netProfit).toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ROI</div>
              <div className="text-3xl font-black text-orange-500 tracking-tighter">{metricsA.roi.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Comparison Summary Card */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-2xl w-full text-center relative h-full flex flex-col justify-between overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-black uppercase px-6 py-2 rounded-b-2xl tracking-[0.2em] z-10 shadow-lg shadow-orange-100">对比摘要</div>

            <div className="mt-8 flex flex-col items-center flex-grow justify-start pt-6">
              <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center shadow-inner mb-12 transition-all duration-500 ease-in-out border border-emerald-100">
                <svg
                  className="w-14 h-14 transition-transform duration-700 ease-in-out filter drop-shadow-sm"
                  style={{ transform: `rotate(${tiltAngle}deg)` }}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#f59e0b"
                >
                  <path
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                  />
                </svg>
              </div>

              <div className="w-full mb-12">
                <div className="text-gray-400 text-[10px] font-black uppercase mb-3 tracking-[0.2em]">ROI 差异</div>
                <div className="flex items-center justify-center space-x-2">
                  <svg className={`w-8 h-8 transition-colors duration-500 ${roiDiff === 0 ? 'text-gray-200' : (roiDiff > 0 ? 'text-emerald-500' : 'text-rose-500')}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d={roiDiff >= 0 ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} />
                  </svg>
                  <span className={`text-6xl font-black tracking-tighter transition-colors duration-500 ${roiDiff === 0 ? 'text-gray-300' : (roiDiff > 0 ? 'text-emerald-500' : 'text-rose-500')}`}>
                    {Math.abs(roiDiff).toFixed(1)}%
                  </span>
                </div>
                <div className="text-gray-400 text-[10px] font-bold mt-2 uppercase tracking-widest">
                  {Math.abs(roiDiff) < 0.1 ? '无差异' : `${roiDiff > 0 ? projectA.name : projectB.name} 领先`}
                </div>
              </div>

              <div className="w-full pt-8 border-t border-gray-50 mb-10">
                <div className="text-gray-400 text-[10px] font-black uppercase mb-4 tracking-[0.2em] flex items-center justify-center space-x-2">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>利润差距</span>
                </div>
                <div className={`text-5xl font-black tracking-tighter transition-colors duration-500 ${profitDiff === 0 ? 'text-gray-300' : (profitDiff > 0 ? 'text-emerald-500' : 'text-rose-500')}`}>
                  ¥ {Math.round(Math.abs(profitDiff)).toLocaleString()}
                </div>
                <div className="text-gray-400 text-[10px] font-bold mt-2 uppercase tracking-widest">全周期内</div>
              </div>
            </div>

            <div className="bg-gray-100/50 rounded-3xl p-6 text-[11px] text-gray-500 leading-relaxed font-bold border border-gray-100">
              {Math.abs(roiDiff) < 0.1
                ? "分析: 请输入项目参数进行对比分析。我们将为您计算两者的投资回报差异。"
                : roiDiff > 0
                  ? `分析: ${projectA.name} 表现更优。在当前参数下，该方案的资本利用效率更高。`
                  : `分析: ${projectB.name} 表现更优。该方案具有更佳的投资性价比。`}
            </div>
          </div>
        </div>

        {/* Project B Card */}
        <div className="lg:col-span-4 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm relative transition-all hover:shadow-md flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-8 mt-2">
              <div className="flex items-center space-x-2">
                <div className="px-3 py-1 bg-rose-100 text-rose-600 font-bold text-[10px] rounded-md uppercase tracking-widest">项目 B</div>
                <button
                  onClick={() => setImportingFor('B')}
                  className="flex items-center space-x-1 px-2 py-1 bg-gray-50 hover:bg-rose-50 text-gray-400 hover:text-orange-500 rounded-md transition-colors text-[10px] font-bold uppercase tracking-wider border border-gray-100"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  <span>导入</span>
                </button>
              </div>
              <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500 flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
            </div>

            <div className="mb-8">
              <input
                type="text"
                className="text-2xl font-black text-gray-900 w-full border-none p-0 focus:ring-0 bg-transparent placeholder-gray-300"
                value={projectB.name}
                placeholder="输入项目 B 名称"
                onChange={(e) => handleInputChange('B', 'name', e.target.value)}
              />
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">初始成本 (¥)</label>
                <input
                  type="number"
                  className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                  value={projectB.initialCost === 0 ? '' : projectB.initialCost}
                  placeholder="0"
                  onChange={(e) => handleInputChange('B', 'initialCost', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">预期月收入 (¥)</label>
                <input
                  type="number"
                  className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                  value={projectB.monthlyRevenue === 0 ? '' : Math.round(projectB.monthlyRevenue)}
                  placeholder="0"
                  onChange={(e) => handleInputChange('B', 'monthlyRevenue', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">月运营费</label>
                  <input
                    type="number"
                    className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                    value={projectB.monthlyOpEx === 0 ? '' : Math.round(projectB.monthlyOpEx)}
                    placeholder="0"
                    onChange={(e) => handleInputChange('B', 'monthlyOpEx', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">周期 (月)</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-gray-50/50 rounded-2xl px-5 py-4 font-bold text-gray-800 border-none focus:bg-white focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                    value={projectB.duration}
                    onChange={(e) => handleInputChange('B', 'duration', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex items-end justify-between pt-6 border-t border-gray-50">
            <div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">净利润</div>
              <div className={`text-3xl font-black tracking-tighter transition-colors ${metricsB.netProfit < 0 ? 'text-rose-500' : 'text-gray-900'}`}>
                ¥ {Math.round(metricsB.netProfit).toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ROI</div>
              <div className="text-3xl font-black text-rose-500 tracking-tighter">{metricsB.roi.toFixed(1)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Section */}
      <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-sm overflow-hidden relative">
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
          <div>
            <h3 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">财务指标可视化</h3>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em]">数据随输入实时刷新</p>
          </div>
          <div className="flex items-center space-x-6 text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50/50 px-6 py-4 rounded-2xl border border-gray-100">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full shadow-sm shadow-orange-200"></div>
              <span>{projectA.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-rose-500 rounded-full shadow-sm shadow-rose-200"></div>
              <span>{projectB.name}</span>
            </div>
          </div>
        </div>

        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={16}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontWeight: 800, fontSize: 10 }}
                dy={15}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontWeight: 800, fontSize: 10 }}
                tickFormatter={(val) => `¥${Math.abs(val) >= 1000 ? (val / 1000).toFixed(0) + 'k' : Math.round(val)}`}
              />
              <Tooltip
                cursor={{ fill: '#f9fafb' }}
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', fontWeight: 'bold', fontSize: '12px' }}
                itemStyle={{ padding: '4px 0' }}
                formatter={(value: number) => [`¥${Math.round(value).toLocaleString()}`, '金额']}
              />
              <Bar dataKey="projectA" fill="#f59e0b" radius={[12, 12, 0, 0]} name={projectA.name} />
              <Bar dataKey="projectB" fill="#f43f5e" radius={[12, 12, 0, 0]} name={projectB.name} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Import Modal */}
      {importingFor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setImportingFor(null)}></div>
          <div className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">从历史记录导入</h3>
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">选择要导入至项目 {importingFor} 的数据</p>
              </div>
              <button onClick={() => setImportingFor(null)} className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-4">
              {isLoadingHistory ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full inline-block mb-4"></div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">加载中...</p>
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-12">
                  <div className="p-4 bg-gray-50 rounded-full inline-block mb-4">
                    <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                  </div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">暂无历史记录</p>
                  <p className="text-xs text-gray-300 mt-1">请先前往“项目分析”页保存计算结果</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {history.map(proj => (
                    <button
                      key={proj.id}
                      onClick={() => handleImport(proj)}
                      className="flex items-center justify-between p-5 bg-white hover:bg-orange-50/50 border border-gray-100 rounded-3xl transition-all group text-left hover:scale-[1.02] active:scale-95"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${proj.color || 'bg-gray-50'}`}>
                          {proj.icon || '📊'}
                        </div>
                        <div>
                          <div className="font-black text-gray-900 text-lg tracking-tight group-hover:text-orange-600 transition-colors">{proj.name}</div>
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{proj.date} · {proj.duration}个月</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-black text-orange-500 tracking-tighter">{proj.roi.toFixed(1)}%</div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ROI</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="p-6 bg-gray-50/50 border-t border-gray-50 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">数据将自动按月度频率转换</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComparisonPage;
