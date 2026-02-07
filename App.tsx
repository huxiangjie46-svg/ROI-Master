
import React from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import HistoryPage from './pages/HistoryPage';
import CalculationPage from './pages/CalculationPage';
import ComparisonPage from './pages/ComparisonPage';

const Header: React.FC = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const navLinks = [
    { name: '项目分析', path: '/calculation' },
    { name: '历史记录', path: '/history' },
    { name: '项目对比', path: '/comparison' },
    { name: '关于', path: '/about' },
  ];

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-white shadow-sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <span className="font-bold text-xl text-gray-800">ROI Master</span>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const isActive = currentPath === link.path || (link.path === '/calculation' && currentPath === '/');
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center space-x-4">
          <Link to="/calculation" className="bg-primary hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md active:scale-95">
            + 新建分析
          </Link>
          <img
            src="https://picsum.photos/seed/roi-master-user/64/64"
            alt="User Avatar"
            className="w-10 h-10 rounded-full border-2 border-orange-100 cursor-pointer"
          />
        </div>
      </div>
    </header>
  );
};

const Footer: React.FC = () => (
  <footer className="py-8 border-t border-gray-100 text-center text-gray-400 text-xs">
    © 2024 ROI Master. 财务数据仅供估算参考。
  </footer>
);

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<CalculationPage />} />
            <Route path="/calculation" element={<CalculationPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/comparison" element={<ComparisonPage />} />
            <Route path="/about" element={<div className="max-w-7xl mx-auto p-12 text-center text-gray-500">关于我们页面建设中...</div>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
