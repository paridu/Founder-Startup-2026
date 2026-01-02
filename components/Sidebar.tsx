
import React from 'react';
import { StartupPhase } from '../types';

interface SidebarProps {
  currentPhase: StartupPhase;
  onPhaseSelect: (phase: StartupPhase) => void;
  onStrategicReview: () => void;
  onAutoRun: () => void;
  onShowHistory: () => void;
  onDownloadPresentation: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentPhase, 
  onPhaseSelect, 
  onStrategicReview, 
  onAutoRun, 
  onShowHistory,
  onDownloadPresentation
}) => {
  const phases = Object.values(StartupPhase);

  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <i className="fas fa-briefcase text-blue-500"></i>
          Founder OS <span className="text-xs bg-blue-600 px-2 py-0.5 rounded ml-2">2026</span>
        </h1>
        <p className="text-slate-500 text-xs mt-1">AI Co-Founder เชิงกลยุทธ์</p>
      </div>

      <nav className="flex-1 px-4 space-y-1 py-4 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-500 px-2 mb-2 uppercase tracking-wider">ระยะของโปรเจกต์</p>
        {phases.map((phase) => (
          <button
            key={phase}
            onClick={() => onPhaseSelect(phase)}
            className={`w-full text-left px-4 py-2.5 rounded-lg text-xs transition-all flex items-center gap-3 ${
              currentPhase === phase 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-sm' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <i className={`fas ${getIconForPhase(phase)} w-4 text-center opacity-70`}></i>
            <span className="leading-tight">{phase}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2 bg-slate-900/50">
        <button 
          onClick={onShowHistory}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 border border-slate-700"
        >
          <i className="fas fa-history text-blue-500"></i>
          คลังประวัติ AHP
        </button>
        <button 
          onClick={onAutoRun}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30"
        >
          <i className="fas fa-forward-fast"></i>
          Auto-Run 5 ขั้นตอน
        </button>
        <button 
          onClick={onDownloadPresentation}
          className="w-full bg-slate-800 hover:bg-slate-700 text-emerald-400 py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 border border-slate-700"
        >
          <i className="fas fa-file-export"></i>
          Export Presentation.md
        </button>
        <button 
          onClick={onStrategicReview}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-400 py-3 px-4 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 opacity-80"
        >
          <i className="fas fa-search-dollar"></i>
          รีวิวกลยุทธ์ (Review)
        </button>
        <div className="text-[10px] text-slate-500 text-center px-4 leading-relaxed mt-2 opacity-50 italic">
          "ผลลัพธ์ > โปรดักต์ > โค้ด"
        </div>
      </div>
    </aside>
  );
};

const getIconForPhase = (phase: StartupPhase) => {
  if (phase.includes('1')) return 'fa-lightbulb';
  if (phase.includes('2')) return 'fa-hand-holding-hand';
  if (phase.includes('3')) return 'fa-mountain';
  if (phase.includes('4')) return 'fa-money-bill-trend-up';
  if (phase.includes('5')) return 'fa-microchip';
  return 'fa-rocket';
};

export default Sidebar;
