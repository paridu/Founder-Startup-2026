
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { THAI_SUGGESTIONS } from '../constants';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  onGenerateImage: (msgId: string, content: string) => void;
  isLoading: boolean;
  isGeneratingImage?: string | null; // ID of the message being processed
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, onGenerateImage, isLoading, isGeneratingImage }) => {
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleCopyAll = () => {
    const chatHistory = messages
      .map(m => `${m.role === 'user' ? 'Founder' : 'Co-Founder'}: ${m.content}`)
      .join('\n\n---\n\n');
    
    navigator.clipboard.writeText(chatHistory);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 relative">
      {/* Header with Actions */}
      <div className="absolute top-0 inset-x-0 p-4 flex justify-end z-20 pointer-events-none">
        {messages.length > 0 && (
          <button
            onClick={handleCopyAll}
            className="pointer-events-auto bg-slate-900/80 hover:bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 transition-all flex items-center gap-2 backdrop-blur-sm shadow-xl"
          >
            <i className={`fas ${copied ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
            {copied ? 'คัดลอกแล้ว!' : 'คัดลอกทั้งหมด'}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 pt-16">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 opacity-50">
            <i className="fas fa-comments text-5xl"></i>
            <p className="text-sm">เริ่มคุยกับ Co-Founder ของคุณได้เลย...</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 relative group ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                  : 'bg-slate-900 text-slate-200 border border-slate-800'
              }`}
            >
              <div className="text-[10px] font-bold opacity-50 mb-1 uppercase tracking-wider flex justify-between items-center">
                <span>{msg.role === 'user' ? 'คุณ' : 'Co-Founder (AI)'}</span>
                {msg.role === 'model' && !msg.imageUrl && (
                  <button 
                    onClick={() => onGenerateImage(msg.id, msg.content)}
                    disabled={!!isGeneratingImage}
                    className="opacity-0 group-hover:opacity-100 transition-opacity ml-4 text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    title="สร้างรูปภาพประกอบไอเดียนี้"
                  >
                    <i className={`fas ${isGeneratingImage === msg.id ? 'fa-spinner fa-spin' : 'fa-image'}`}></i>
                    <span className="text-[9px] uppercase font-bold">Visual</span>
                  </button>
                )}
              </div>
              
              {msg.imageUrl && (
                <div className="my-3 overflow-hidden rounded-lg border border-slate-700 shadow-inner">
                  <img src={msg.imageUrl} alt="Concept Visual" className="w-full h-auto object-cover max-h-64" />
                </div>
              )}

              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {msg.content}
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-800/50">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <i className="fas fa-globe-asia text-blue-500"></i>
                    แหล่งที่มา (Grounding Sources)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map((source, idx) => (
                      <a
                        key={idx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] bg-slate-950 border border-slate-800 hover:border-blue-500/50 text-blue-400 py-1 px-2 rounded transition-all flex items-center gap-1.5 truncate max-w-[200px]"
                      >
                        <i className="fas fa-link text-[8px] opacity-50"></i>
                        {source.title || source.uri}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Loading Indicator */}
      {isLoading && !isGeneratingImage && (
        <div className="absolute inset-x-0 bottom-36 flex justify-center z-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-slate-900/90 backdrop-blur-md border border-blue-500/30 rounded-full px-6 py-3 flex items-center gap-4 shadow-2xl shadow-blue-950">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-duration:0.6s]"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.1s]"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.2s]"></div>
            </div>
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Co-Founder กำลังวิเคราะห์...</span>
          </div>
        </div>
      )}

      {/* Suggestion Chips */}
      {!isLoading && (
        <div className="px-4 pb-2 bg-slate-950/50 backdrop-blur-sm shrink-0">
          <div className="flex overflow-x-auto gap-2 pb-2 no-scrollbar max-w-4xl mx-auto scroll-smooth">
            {THAI_SUGGESTIONS.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => onSendMessage(suggestion)}
                className="whitespace-nowrap bg-slate-900 border border-slate-800 hover:border-blue-500/50 text-slate-400 hover:text-blue-300 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all shadow-sm"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 bg-slate-900 border-t border-slate-800 shadow-xl shrink-0">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="พิมพ์ความคิดหรือคำถามเชิงกลยุทธ์ที่นี่..."
            className="flex-1 bg-slate-950 border border-slate-700 text-white rounded-xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-lg shadow-blue-900/40 shrink-0"
          >
            <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
          </button>
        </form>
        <p className="text-center text-[10px] text-slate-600 mt-3 font-medium uppercase tracking-tighter">
          "ผลลัพธ์ > โปรดักต์ > โค้ด" • 2026 Founder OS AI
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
