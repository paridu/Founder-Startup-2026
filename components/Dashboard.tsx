
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { StartupPhase, ValidationMetrics } from '../types';

interface DashboardProps {
  currentPhase: StartupPhase;
  metrics: ValidationMetrics;
  onQuestionClick: (q: string) => void;
  onMarketResearch: () => void;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 p-2 rounded shadow-xl text-xs">
        <p className="text-slate-300 font-bold">{payload[0].name}</p>
        <p className="text-blue-400 font-mono text-lg">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

const Dashboard: React.FC<DashboardProps> = ({ currentPhase, metrics, onQuestionClick, onMarketResearch }) => {
  const chartData = [
    { subject: 'ความรุนแรงของ Pain', value: Math.round(metrics.painSeverity), fullMark: 100 },
    { subject: 'ความลึกของตลาด', value: Math.round(metrics.marketDepth), fullMark: 100 },
    { subject: 'ศักยภาพรายได้', value: Math.round(metrics.revenuePotential), fullMark: 100 },
    { subject: 'กำแพงป้องกัน', value: Math.round(metrics.bigTechDefense), fullMark: 100 },
  ];

  const getPhaseQuestions = (phase: StartupPhase): string[] => {
    if (phase.includes('1')) {
      return [
        "ลองเล่าเวิร์กโฟลว์ตั้งแต่ 9 โมงเช้าถึง 5 โมงเย็นของลูกค้า จุดไหนที่ความเจ็บปวดนี้รุนแรงที่สุด?",
        "อะไรคือความน่าหงุดหงิดที่สุดของซอฟต์แวร์ที่พวกเขาใช้อยู่ตอนนี้?",
        "เมื่อปัญหานี้เกิดขึ้น ลูกค้ามีปฏิกิริยาทางอารมณ์อย่างไรทันที?",
        "พวกเขาใช้วิธี Manual อะไรบ้าง (Excel, LINE, โพสต์อิท) ในการแก้ปัญหาเฉพาะหน้า?"
      ];
    }
    if (phase.includes('2')) {
      return [
        "ถ้าเราทำสิ่งนี้ด้วยมือให้พวกเขา อะไรคือ 'ไฟล์ผลลัพธ์' ที่พวกเขาอยากเห็นที่สุด?",
        "ข้อมูลขั้นต่ำที่สุดที่เราต้องใช้เพื่อพิสูจน์คุณค่าคืออะไร?",
        "เราจะส่งมอบผลลัพธ์แรกให้ลูกค้าภายใน 24 ชั่วโมงได้อย่างไร?"
      ];
    }
    if (phase.includes('3')) {
      return [
        "ส่วนไหนของอุตสาหกรรมนี้ที่น่าเบื่อที่สุด และต้องป้อนข้อมูลด้วยมือเยอะที่สุด?",
        "ซอฟต์แวร์เก่า (ยุคก่อน 2010) ตัวไหนที่ยังเป็นมาตรฐานในวงการนี้?",
        "กฎหมายหรือระเบียบข้อบังคับ 3 อย่างที่ทำให้คนนอกเข้ามาเล่นตลาดนี้ได้ยากคืออะไร?"
      ];
    }
    return ["อุปสรรคสำคัญตอนนี้คืออะไร?", "เราจะเพิ่มราคาเป็น 2 ต่อได้อย่างไร?"];
  };

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl space-y-8">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2 text-white">
          <i className="fas fa-fingerprint text-blue-400"></i>
          ข้อมูลเชิงลึกของลูกค้า
        </h2>
        <p className="text-slate-500 text-sm">การสำรวจปัญหา "คอขาดบาดตาย"</p>
      </div>

      <div className="h-56 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Radar
              name="คะแนนกลยุทธ์"
              dataKey="value"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.5}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-4">
        <button
          onClick={onMarketResearch}
          className="w-full bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 py-4 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 group"
        >
          <div className="flex items-center gap-2">
            <i className="fas fa-search-plus text-sm group-hover:scale-110 transition-transform"></i>
            วิจัยตลาดและคู่แข่งเชิงลึก (Deep Research)
          </div>
          <span className="text-[9px] font-normal opacity-60 uppercase tracking-widest">ใช้ Google Search ดึงสถิติจริง</span>
        </button>

        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">คำถามเจาะลึก</h3>
          <span className="text-[10px] bg-amber-600/20 text-amber-400 px-2 py-0.5 rounded uppercase font-bold">การสืบสวน</span>
        </div>
        <div className="space-y-2">
          {getPhaseQuestions(currentPhase).map((q, idx) => (
            <button
              key={idx}
              onClick={() => onQuestionClick(q)}
              className="w-full text-left p-3 bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-blue-500/50 rounded-lg transition-all group"
            >
              <div className="flex gap-3">
                <i className="fas fa-question-circle text-blue-500/50 group-hover:text-blue-400 mt-0.5"></i>
                <span className="text-xs text-slate-300 group-hover:text-white transition-colors leading-relaxed">
                  {q}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-slate-800">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">จุดบอดข้อมูล (Knowledge Gaps)</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">ความชัดเจนของเวิร์กโฟลว์</span>
            <span className="text-slate-300 font-mono">
              {metrics.marketDepth > 60 ? 'ชัดเจน' : 'ยังเห็นไม่ครบ'}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full transition-all duration-500" style={{ width: `${metrics.marketDepth}%` }}></div>
          </div>
          <div className="flex items-center justify-between text-[11px] mt-2">
            <span className="text-slate-400">แผนผังเครื่องมือที่ล้มเหลว</span>
            <span className="text-slate-300 font-mono">
              {metrics.painSeverity > 70 ? 'ระบุได้แล้ว' : 'ไม่ระบุ'}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-slate-700 h-full transition-all duration-500" style={{ width: `${metrics.painSeverity}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
