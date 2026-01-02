
import React from 'react';
import { AhpRecord } from '../types';

interface AhpHistoryProps {
  history: AhpRecord[];
  onSelect: (record: AhpRecord) => void;
  onClose: () => void;
  onClear: () => void;
}

const AhpHistory: React.FC<AhpHistoryProps> = ({ history, onSelect, onClose, onClear }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl max-h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <i className="fas fa-history text-blue-500"></i>
              ประวัติการวิเคราะห์ AHP
            </h2>
            <p className="text-slate-500 text-xs">คลังไอเดียที่ผ่านการคัดเลือกเชิงกลยุทธ์</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <i className="fas fa-folder-open text-4xl mb-4 block opacity-20"></i>
              ไม่มีข้อมูลประวัติการวิเคราะห์
            </div>
          ) : (
            history.map((record) => (
              <div 
                key={record.id}
                className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition-all group cursor-pointer"
                onClick={() => onSelect(record)}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded">
                    {new Date(record.timestamp).toLocaleDateString('th-TH')}
                  </span>
                  <div className="flex gap-2">
                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                      <i className="fas fa-star text-amber-500"></i>
                      AHP Winner
                    </div>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-slate-200 mb-2 group-hover:text-blue-400 transition-colors">
                  {record.winnerIdea}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 mb-4">
                  <i className="fas fa-users mr-1"></i> {record.customers}
                </p>
                <div className="grid grid-cols-4 gap-2 border-t border-slate-800/50 pt-3">
                  <div className="text-center">
                    <div className="text-[9px] text-slate-500 uppercase">Pain</div>
                    <div className="text-xs font-mono text-slate-300">{Math.round(record.metrics.painSeverity)}%</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[9px] text-slate-500 uppercase">Depth</div>
                    <div className="text-xs font-mono text-slate-300">{Math.round(record.metrics.marketDepth)}%</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[9px] text-slate-500 uppercase">Rev</div>
                    <div className="text-xs font-mono text-slate-300">{Math.round(record.metrics.revenuePotential)}%</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[9px] text-slate-500 uppercase">Def</div>
                    <div className="text-xs font-mono text-slate-300">{Math.round(record.metrics.bigTechDefense)}%</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div className="p-4 bg-slate-950/50 border-t border-slate-800 flex justify-end">
            <button 
              onClick={onClear}
              className="text-xs text-rose-500 hover:text-rose-400 font-medium px-4 py-2"
            >
              ลบประวัติทั้งหมด
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AhpHistory;
