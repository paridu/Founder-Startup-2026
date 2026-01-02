
import React, { useState, useEffect, useCallback } from 'react';
import { StartupPhase, Message, StartupContext, ValidationMetrics, AhpRecord, MessageSource } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import AhpHistory from './components/AhpHistory';
import { coFounderService } from './services/geminiService';
import { INITIAL_CONTEXT_PROMPT } from './constants';

const DEMO_CASES = [
  {
    title: "PT Billing Niche",
    idea: "การตรวจสอบสิทธิ์ประกันที่ถูกปฏิเสธสำหรับคลินิกกายภาพบำบัดขนาดเล็ก คลินิกสูญเสียรายได้กว่า 12% เพราะไม่มีเวลาไปสู้กับบริษัทประกันเรื่อง 'Coding Errors'",
    customers: "เจ้าของคลินิกกายภาพบำบัดอิสระ (1-5 สาขา)",
    constraints: "ผู้ก่อตั้งคนเดียว, งบ 1 แสนบาท, ทำงานพาร์ทไทม์ 15 ชม./สัปดาห์"
  },
  {
    title: "Law Firm Intake",
    idea: "การคัดกรองเคสและเช็ค 'Conflict of Interest' สำหรับสำนักงานกฎหมายที่มีเคสอุบัติเหตุจำนวนมาก พวกเขาได้รับ Leads 500+ ต่อเดือน แต่ 80% เป็นขยะ ซึ่งเสียเวลาทนายอาวุโสกว่า 40 ชม./เดือน",
    customers: "พาร์ทเนอร์สำนักงานกฎหมายด้านอุบัติเหตุขนาดกลาง",
    constraints: "ผู้ก่อตั้งคนเดียว, งบ 1.5 แสนบาท, ทำงาน 20 ชม./สัปดาห์"
  }
];

const SEARCH_SOURCE_OPTIONS = [
  { id: 'ycombinator', name: 'Y Combinator', domain: 'ycombinator.com' },
  { id: 'reddit', name: 'Reddit (r/startups)', domain: 'reddit.com/r/startups' },
  { id: 'indiehackers', name: 'Indie Hackers', domain: 'indiehackers.com' },
  { id: 'producthunt', name: 'Product Hunt', domain: 'producthunt.com' },
  { id: 'techcrunch', name: 'TechCrunch', domain: 'techcrunch.com' },
  { id: 'hacker_news', name: 'Hacker News', domain: 'news.ycombinator.com' }
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState<string | null>(null);
  const [researchStatus, setResearchStatus] = useState<string | null>(null);
  const [currentPhase, setCurrentPhase] = useState<StartupPhase>(StartupPhase.IDEA_VALIDATION);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [ahpHistory, setAhpHistory] = useState<AhpRecord[]>([]);
  const [selectedSources, setSelectedSources] = useState<string[]>(['ycombinator', 'reddit', 'indiehackers']);
  
  const [context, setContext] = useState<StartupContext>({
    idea: '',
    customers: '',
    constraints: '',
    currentPhase: StartupPhase.IDEA_VALIDATION,
    searchSources: []
  });

  const [metrics, setMetrics] = useState<ValidationMetrics>({
    painSeverity: 65,
    marketDepth: 40,
    revenuePotential: 75,
    bigTechDefense: 30
  });

  // Load everything from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('founder_ahp_history');
    if (savedHistory) {
      try { setAhpHistory(JSON.parse(savedHistory)); } catch (e) { console.error(e); }
    }

    const savedContext = localStorage.getItem('founder_active_context');
    const savedMessages = localStorage.getItem('founder_active_messages');
    const savedMetrics = localStorage.getItem('founder_active_metrics');

    if (savedContext && savedMessages) {
      try {
        setContext(JSON.parse(savedContext));
        setMessages(JSON.parse(savedMessages));
        if (savedMetrics) setMetrics(JSON.parse(savedMetrics));
        setIsSetupComplete(true);
      } catch (e) {
        console.error("Failed to restore active session", e);
      }
    }
  }, []);

  // Persist active session data whenever it changes
  useEffect(() => {
    if (isSetupComplete) {
      localStorage.setItem('founder_active_context', JSON.stringify(context));
      localStorage.setItem('founder_active_messages', JSON.stringify(messages));
      localStorage.setItem('founder_active_metrics', JSON.stringify(metrics));
    }
  }, [messages, context, metrics, isSetupComplete]);

  // Persist AHP history
  useEffect(() => {
    localStorage.setItem('founder_ahp_history', JSON.stringify(ahpHistory));
  }, [ahpHistory]);

  const handleSendMessage = useCallback(async (text: string, isSystemPrompt: boolean = false) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };
    
    if (!isSystemPrompt) {
      setMessages(prev => [...prev, userMsg]);
    }
    setIsLoading(true);

    try {
      const response = await coFounderService.sendMessage(text);
      
      // Extract grounding sources
      const sources: MessageSource[] = [];
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web && chunk.web.uri) {
            sources.push({ uri: chunk.web.uri, title: chunk.web.title });
          }
        });
      }

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text || "กำลังประมวลผลกลยุทธ์เพื่อคุณ...",
        timestamp: Date.now(),
        sources: sources.length > 0 ? sources : undefined
      };
      setMessages(prev => [...prev, modelMsg]);
      
      setMetrics(prev => ({
        ...prev,
        painSeverity: Math.min(100, Math.max(0, prev.painSeverity + (Math.random() * 10 - 3))),
        marketDepth: Math.min(100, Math.max(0, prev.marketDepth + (Math.random() * 6 - 2))),
        revenuePotential: Math.min(100, Math.max(0, prev.revenuePotential + (Math.random() * 8 - 2))),
        bigTechDefense: Math.min(100, Math.max(0, prev.bigTechDefense + (Math.random() * 5 - 1))),
      }));
    } catch (error) {
      console.error("Failed to send message:", error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "เกิดข้อผิดพลาดในการเชื่อมต่อกับ Co-Founder โปรดลองใหม่อีกครั้ง",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleMarketResearch = async () => {
    const researchPrompt = `
    ใช้ Google Search เพื่อวิจัยข้อมูลตลาดสำหรับไอเดียนี้: "${context.idea}"
    1. ค้นหาสถิติที่เกี่ยวข้อง (Industry Statistics) เช่น ขนาดตลาด หรือ อัตราการสูญเสียรายได้ใน Niche นี้
    2. ค้นหาคู่แข่งโดยตรง (Direct Competitors) หรือโซลูชันที่คล้ายคลึงกันในปัจจุบัน
    3. ระบุช่องว่างของตลาด (Market Gaps) ที่คู่แข่งยังทำได้ไม่ดีพอ
    
    โปรดแสดงแหล่งที่มาของข้อมูล (Links) ให้ชัดเจน
    `;
    handleSendMessage(researchPrompt, false);
  };

  const handleGenerateImage = async (msgId: string, content: string) => {
    setIsGeneratingImage(msgId);
    try {
      // Improved regex to avoid undefined captures and adding safety check
      const summaryMatch = content.match(/(?:ไอเดียที่ชนะ|ไอเดียหลัก|Master Plan).*?[:\s]+(.*)/i);
      const prompt = (summaryMatch && summaryMatch[1]) ? summaryMatch[1].split('\n')[0].trim() : content.substring(0, 100);
      
      const imageUrl = await coFounderService.generateImage(prompt);
      if (imageUrl) {
        setMessages(prev => prev.map(m => 
          m.id === msgId ? { ...m, imageUrl } : m
        ));
      }
    } catch (error) {
      console.error("Failed to generate image:", error);
    } finally {
      setIsGeneratingImage(null);
    }
  };

  const handleSetupSubmit = async (e?: React.FormEvent, customContext?: any) => {
    if (e) e.preventDefault();
    
    const targetContext = customContext || context;
    if (!targetContext.idea || !targetContext.customers) return;
    
    setIsLoading(true);
    setIsSetupComplete(true);

    const initialPrompt = INITIAL_CONTEXT_PROMPT
      .replace('{{idea}}', targetContext.idea)
      .replace('{{customers}}', targetContext.customers)
      .replace('{{constraints}}', targetContext.constraints || 'ไม่มีระบุ');

    try {
      const response = await coFounderService.initChat(initialPrompt);
      const modelMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        content: response.text || "ตั้งค่าสำเร็จ มาเริ่มวิเคราะห์ธุรกิจของคุณกัน",
        timestamp: Date.now()
      };
      setMessages([modelMsg]);
      setContext({ ...targetContext, currentPhase: StartupPhase.IDEA_VALIDATION });
      
      if (customContext) {
        setMetrics({
          painSeverity: 80 + Math.random() * 10,
          marketDepth: 65 + Math.random() * 10,
          revenuePotential: 75 + Math.random() * 10,
          bigTechDefense: 80 + Math.random() * 10
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSource = (sourceId: string) => {
    setSelectedSources(prev => 
      prev.includes(sourceId) 
        ? prev.filter(s => s !== sourceId) 
        : [...prev, sourceId]
    );
  };

  const handleAIResearchMode = async () => {
    setIsLoading(true);
    setResearchStatus("กำลังค้นหาไอเดียจาก Google Search...");
    
    const domains = SEARCH_SOURCE_OPTIONS
      .filter(s => selectedSources.includes(s.id))
      .map(s => s.domain)
      .join(', ');

    try {
      await coFounderService.initChat("สวัสดี คุณคือ AI Research Mode. โปรดเตรียมพร้อมใช้ Google Search เพื่อหาไอเดียสตาร์ทอัพ");
      setResearchStatus(`กำลังค้นหาข้อมูลจาก: ${selectedSources.length} แหล่งที่เลือก...`);
      
      const response = await coFounderService.sendMessage(`
        จงใช้ Google Search เพื่อค้นหา 5 ไอเดียสตาร์ทอัพ หรือ ปัญหาในอุตสาหกรรม (Niche Pains) ที่น่าสนใจในปี 2025-2026 
        **โดยเน้นการค้นหาข้อมูลจากแหล่งดังต่อไปนี้เป็นหลัก: ${domains}**
        
        จากนั้นใช้หลักการ AHP (Analytic Hierarchy Process) เพื่อคัดเลือก 1 ไอเดียที่ดีที่สุด 
        โดยใช้เกณฑ์: Pain Severity, Market Depth, Revenue Potential, และ Big Tech Defense
        
        แสดงกระบวนการ:
        1. รายชื่อ 5 ไอเดียสั้นๆ (ระบุแหล่งที่มาว่าพบจากเว็บไหน)
        2. ตารางคะแนน AHP เปรียบเทียบ
        3. ประกาศไอเดียที่ชนะ พร้อมเหตุผล และกลุ่มลูกค้าเป้าหมาย
        
        ตอบเป็นภาษาไทย
      `);
      
      setResearchStatus(null);
      setIsSetupComplete(true);
      
      // Extract grounding sources for the initial research
      const sources: MessageSource[] = [];
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web && chunk.web.uri) {
            sources.push({ uri: chunk.web.uri, title: chunk.web.title });
          }
        });
      }

      const modelMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        content: response.text || "การวิจัยเสร็จสิ้น นี่คือไอเดียที่ผ่านการคัดเลือกด้วย AHP",
        timestamp: Date.now(),
        sources: sources.length > 0 ? sources : undefined
      };
      
      const initialMessages = [modelMsg];
      setMessages(initialMessages);
      
      const newMetrics = {
        painSeverity: 90,
        marketDepth: 85,
        revenuePotential: 80,
        bigTechDefense: 95
      };
      setMetrics(newMetrics);

      // Improved regex to avoid undefined captures and adding safety check
      const winnerMatch = response.text?.match(/(?:ผู้ชนะ|ไอเดียที่ชนะ|ไอเดียที่เลือก).*?[:\s]+(.*)/i);
      const winnerIdea = (winnerMatch && winnerMatch[1]) ? winnerMatch[1].split('\n')[0].trim() : "AI Generated Idea";

      const newRecord: AhpRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        winnerIdea: winnerIdea,
        customers: "ระบุในรายละเอียดการวิเคราะห์",
        fullAnalysis: response.text || "",
        messages: initialMessages,
        metrics: newMetrics
      };
      
      setAhpHistory(prev => [newRecord, ...prev]);
      setContext({ idea: winnerIdea, customers: "Target identified in research", constraints: '', currentPhase: StartupPhase.IDEA_VALIDATION });

    } catch (err) {
      console.error(err);
      setResearchStatus("เกิดข้อผิดพลาดในการวิจัย...");
      setTimeout(() => setResearchStatus(null), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (record: AhpRecord) => {
    setIsHistoryOpen(false);
    setIsSetupComplete(true);
    setContext({
      idea: record.winnerIdea,
      customers: record.customers,
      constraints: '',
      currentPhase: StartupPhase.IDEA_VALIDATION
    });
    setMessages(record.messages || [{
      id: Date.now().toString(),
      role: 'model',
      content: record.fullAnalysis,
      timestamp: record.timestamp
    }]);
    setMetrics(record.metrics);
  };

  const handleStrategicReview = () => {
    handleSendMessage("ช่วยทำรีวิวเชิงกลยุทธ์ (Strategic Review) วิเคราะห์บทสนทนาของเราและระบุความเสี่ยง 3 อันดับแรกของโมเดลธุรกิจนี้ในตอนนี้");
  };

  const handleAutoRun = () => {
    handleSendMessage(`
โปรดรันกลยุทธ์อัติโนมัติครอบคลุมทั้ง 5 ขั้นตอนสำหรับไอเดียนี้:
1. การตรวจสอบไอเดีย (Real Pain vs Fake Pain)
2. การออกแบบ Manual MVP (เน้น Result > Code)
3. การเจาะลึก Niche ที่น่าเบื่อ (Boring But Deep)
4. โมเดลการสร้างรายได้ (Monetization)
5. แผนการเริ่มทำ Automation (Roadmap)

สรุปเป็น Master Plan 2026 ให้ชัดเจนและนำไปใช้ได้จริงทันที
    `, true);
    setCurrentPhase(StartupPhase.AUTOMATION);
  };

  const startNewProject = () => {
    if (messages.length > 0 && confirm("เริ่มโปรเจกต์ใหม่? ระบบจะบันทึกประวัติการแชทปัจจุบันไว้ในคลังประวัติ (ถ้าเป็น AHP) หรือจะลบออกถ้าไม่ได้เซฟ")) {
      setIsSetupComplete(false);
      setMessages([]);
      setContext({ idea: '', customers: '', constraints: '', currentPhase: StartupPhase.IDEA_VALIDATION });
      localStorage.removeItem('founder_active_context');
      localStorage.removeItem('founder_active_messages');
      localStorage.removeItem('founder_active_metrics');
    } else if (messages.length === 0) {
      setIsSetupComplete(false);
    }
  };

  const handleDownloadPresentation = () => {
    const markdownContent = `
# Project Presentation: ${context.idea || 'New Startup Idea'}
**Date Exported:** ${new Date().toLocaleDateString('th-TH')}

## 1. Executive Summary
- **Target Customers:** ${context.customers || 'Not specified'}
- **Current Constraints:** ${context.constraints || 'Not specified'}
- **Project Stage:** ${currentPhase}

## 2. Strategic Metrics (AHP/Validation)
| Dimension | Score (%) |
|-----------|-----------|
| Pain Severity | ${Math.round(metrics.painSeverity)}% |
| Market Depth | ${Math.round(metrics.marketDepth)}% |
| Revenue Potential | ${Math.round(metrics.revenuePotential)}% |
| Big Tech Defense | ${Math.round(metrics.bigTechDefense)}% |

## 3. Discussion Summary & Strategy
${messages.map(m => `
### ${m.role === 'user' ? 'Founder' : 'Co-Founder (Strategic AI)'}
${m.content}
${m.imageUrl ? `![Visual Concept](${m.imageUrl})` : ''}
${m.sources ? `\nSources:\n${m.sources.map(s => `- [${s.title || s.uri}](${s.uri})`).join('\n')}` : ''}
`).join('\n---\n')}

## 4. Master Plan & Next Steps
- **Focus:** ${currentPhase}
- **Guiding Principle:** Result > Product > Code

---
Generated by Founder OS 2026 AI Co-Founder.
    `;

    const blob = new Blob([markdownContent.trim()], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `presentation-${(context.idea || 'startup').toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuestionClick = (q: string) => {
    handleSendMessage(`ประเด็นการสืบสวน: "${q}" มาวิเคราะห์เรื่องนี้อย่างละเอียด เริ่มจากอธิบายว่าทำไมคำถามนี้ถึงสำคัญต่อการตรวจสอบไอเดียของเรา`);
  };

  if (!isSetupComplete) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-indigo-600/10 rounded-full blur-[100px] animate-pulse"></div>

        <div className="max-w-xl w-full bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl relative z-10 overflow-y-auto max-h-[90vh]">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-900/40">
              <i className="fas fa-microchip text-2xl text-white"></i>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Founder OS 2026</h1>
            <p className="text-slate-400 text-xs mt-1 uppercase tracking-widest font-bold">Research. Validate. Scale.</p>
          </div>

          {researchStatus ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-6">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <i className="fas fa-search text-blue-400 animate-pulse"></i>
                </div>
              </div>
              <div className="text-center px-6">
                <p className="text-blue-400 font-bold animate-pulse uppercase tracking-widest text-[10px] mb-2">Google Search Mode Active</p>
                <p className="text-slate-200 text-base font-medium leading-relaxed">{researchStatus}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">การวิจัยอัติโนมัติ (Research Mode)</h2>
                  <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold">ALPHA</span>
                </div>
                
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {SEARCH_SOURCE_OPTIONS.map(source => (
                      <button
                        key={source.id}
                        type="button"
                        onClick={() => toggleSource(source.id)}
                        className={`text-[10px] px-3 py-1.5 rounded-full border transition-all flex items-center gap-2 ${
                          selectedSources.includes(source.id)
                            ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                            : 'bg-slate-900 border-slate-700 text-slate-500 grayscale hover:grayscale-0'
                        }`}
                      >
                        <i className={`fas ${selectedSources.includes(source.id) ? 'fa-check-circle' : 'fa-circle-notch opacity-30'}`}></i>
                        {source.name}
                      </button>
                    ))}
                  </div>
                  
                  <button 
                    type="button"
                    onClick={handleAIResearchMode}
                    disabled={selectedSources.length === 0}
                    className="group w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/40 flex items-center justify-center gap-3 border border-blue-400/20"
                  >
                    <i className="fas fa-wand-magic-sparkles text-amber-300"></i>
                    AI ค้นหาและคัดเลือกไอเดีย (AHP)
                  </button>
                </div>
              </div>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-slate-600 text-[10px] uppercase font-bold tracking-widest">หรือใส่ไอเดียเอง</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              <form onSubmit={handleSetupSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">ไอเดียสตาร์ทอัพ</label>
                    <textarea 
                      value={context.idea}
                      onChange={e => setContext({...context, idea: e.target.value})}
                      placeholder="เช่น ระบบ reconciliation ข้อมูลประกัน..."
                      className="w-full bg-slate-950/50 border border-slate-700 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">กลุ่มลูกค้า</label>
                    <input 
                      value={context.customers}
                      onChange={e => setContext({...context, customers: e.target.value})}
                      type="text"
                      placeholder="เช่น เจ้าของคลินิกขนาดกลาง..."
                      className="w-full bg-slate-950/50 border border-slate-700 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button 
                    type="submit"
                    disabled={!context.idea || !context.customers}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-700 text-sm"
                  >
                    ยืนยันข้อมูล
                  </button>
                  {ahpHistory.length > 0 && (
                    <button 
                      type="button"
                      onClick={() => setIsHistoryOpen(true)}
                      className="w-12 h-12 bg-slate-900 border border-slate-800 text-blue-500 rounded-xl flex items-center justify-center hover:bg-slate-800 transition-all shadow-xl"
                      title="ประวัติการวิเคราะห์"
                    >
                      <i className="fas fa-history"></i>
                    </button>
                  )}
                </div>
              </form>

              <div className="grid grid-cols-2 gap-2 pt-2">
                {DEMO_CASES.map((demo, idx) => (
                  <button 
                    key={idx}
                    type="button"
                    onClick={() => handleSetupSubmit(undefined, demo)}
                    className="p-2 bg-slate-800/30 hover:bg-slate-800 text-slate-400 text-[10px] font-medium rounded-lg border border-slate-800 transition-all text-left truncate flex items-center gap-2"
                  >
                    <i className="fas fa-flask text-blue-500/50"></i>
                    {demo.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {isHistoryOpen && (
          <AhpHistory 
            history={ahpHistory} 
            onSelect={handleSelectHistory} 
            onClose={() => setIsHistoryOpen(false)}
            onClear={() => {
              if (confirm('คุณต้องการลบประวัติทั้งหมดใช่หรือไม่?')) {
                setAhpHistory([]);
                localStorage.removeItem('founder_ahp_history');
              }
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200">
      <Sidebar 
        currentPhase={currentPhase} 
        onPhaseSelect={(phase) => {
          setCurrentPhase(phase);
          handleSendMessage(`เปลี่ยนกลยุทธ์: ฉันต้องการเปลี่ยนโฟกัสไปที่ระยะ "${phase}" ช่วยบอกความเสี่ยงหลักที่เราต้องรับมือในระยะนี้ที`, true);
        }} 
        onStrategicReview={handleStrategicReview}
        onAutoRun={handleAutoRun}
        onShowHistory={() => setIsHistoryOpen(true)}
        onDownloadPresentation={handleDownloadPresentation}
      />
      
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 h-full overflow-hidden border-r border-slate-800 flex flex-col">
          <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex justify-between items-center shrink-0">
             <div className="flex flex-col">
                <h2 className="text-sm font-bold text-white truncate max-w-xs">{context.idea}</h2>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{currentPhase}</span>
             </div>
             <button 
              onClick={startNewProject}
              className="text-[10px] font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest flex items-center gap-2"
             >
              <i className="fas fa-plus-circle"></i> โปรเจกต์ใหม่
             </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatInterface 
              messages={messages} 
              onSendMessage={handleSendMessage} 
              onGenerateImage={handleGenerateImage}
              isLoading={isLoading} 
              isGeneratingImage={isGeneratingImage}
            />
          </div>
        </div>
        
        <div className="hidden lg:block w-[400px] p-6 overflow-y-auto bg-slate-950/50">
          <Dashboard 
            currentPhase={currentPhase} 
            metrics={metrics} 
            onQuestionClick={handleQuestionClick}
            onMarketResearch={handleMarketResearch}
          />
          
          <div className="mt-6 p-6 bg-blue-600/5 border border-blue-500/10 rounded-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <i className="fas fa-quote-right text-4xl"></i>
            </div>
            <h3 className="text-xs font-bold text-blue-400 uppercase mb-3 tracking-widest">คติพจน์สำหรับ Founder</h3>
            <p className="text-xs text-blue-200/80 italic leading-relaxed">
              {currentPhase.includes('1') 
                ? "ถ้าความเจ็บปวดนี้ไม่ทำให้ลูกค้านอนไม่หลับ มันก็ไม่คุ้มกับเวลาของคุณ ไปหาจุดที่ 'คอขาดบาดตาย' ให้เจอ"
                : "การส่งมอบงานด้วยมือ (Manual) คือพลังวิเศษของคุณ มันเป็นวิธีเดียวที่จะเห็นเวิร์กโฟลว์จริงก่อนที่คุณจะเริ่มทำ Automation"}
            </p>
          </div>
        </div>
      </main>

      {isHistoryOpen && (
        <AhpHistory 
          history={ahpHistory} 
          onSelect={handleSelectHistory} 
          onClose={() => setIsHistoryOpen(false)}
          onClear={() => {
            if (confirm('คุณต้องการลบประวัติทั้งหมดใช่หรือไม่?')) {
              setAhpHistory([]);
              localStorage.removeItem('founder_ahp_history');
            }
          }}
        />
      )}
    </div>
  );
};

export default App;
