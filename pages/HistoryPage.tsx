
import React, { useState, useEffect } from 'react';
import { ROIProject } from '../types';
import { projectService } from '../services/projectService';

const HistoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [projects, setProjects] = useState<ROIProject[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const data = await projectService.fetchProjects();
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects', error);
    } finally {
      setIsLoading(false);
      setIsLoaded(true);
    }
  };

  // Load data on mount
  useEffect(() => {
    loadProjects();
  }, []);

  // Removed localStorage sync effect

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除这条计算记录吗？')) {
      try {
        await projectService.deleteProject(id);
        // Refresh list
        setProjects(prevProjects => prevProjects.filter(p => p.id !== id));
      } catch (error) {
        alert('删除失败，请重试');
        console.error(error);
      }
    }
  };

  // Clear all is not directly supported by service yet (would need a delete all endpoint or loop)
  // For now we can hide it or implement loop. 
  // Given the requirement, I'll comment it out or implement a simple loop if needed.
  // Re-implementing handleClearAll to just alert for now or loop delete.
  const handleClearAll = async () => {
    if (window.confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      try {
        // Delete one by one for now as we don't have bulk delete
        await Promise.all(projects.map(p => projectService.deleteProject(p.id)));
        setProjects([]);
      } catch (error) {
        console.error('Clear all failed', error);
        alert('清空失败');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">计算历史记录</h1>
          <p className="text-gray-500">查看和管理您过往的 ROI 计算项目。数据将保存在您的浏览器本地。</p>
        </div>
        {projects.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center space-x-1 px-3 py-2 rounded-lg hover:bg-rose-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>清空全部记录</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="搜索项目名称..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="text-sm text-gray-400 font-medium">
          已显示 {filtered.length} / {projects.length} 条记录
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-400 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">项目名称</th>
                <th className="px-6 py-4">ROI (%)</th>
                <th className="px-6 py-4">纯利润 (¥)</th>
                <th className="px-6 py-4">日期</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm ${item.color || 'bg-gray-50'}`}>
                        {item.icon || '📊'}
                      </div>
                      <span className="font-semibold text-gray-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${item.roi > 50 ? 'bg-emerald-50 text-emerald-600' : (item.roi < 0 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600')}`}>
                      <svg className={`w-3 h-3 ${item.roi > 0 ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                      </svg>
                      <span>{item.roi.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 font-bold text-gray-900">
                    ¥ {item.netProfit.toLocaleString()}
                  </td>
                  <td className="px-6 py-5 text-gray-500 text-sm">
                    {item.date}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-90"
                      title="删除记录"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-gray-400">
                    <div className="flex flex-col items-center">
                      <div className="p-4 bg-gray-50 rounded-full mb-4">
                        <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium">暂无历史记录</p>
                      <p className="text-xs text-gray-300 mt-1">在“项目分析”页面完成计算并点击保存后，记录将出现在这里。</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
