import React, { useState } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import axios from 'axios';

export const AIChatDrawer: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ sender: 'USER' | 'COACH'; text: string }>>([
    {
      sender: 'COACH',
      text: "Hello! I'm your AI Career Coach. How can I help you accelerate your prep for your target roles?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userText = input;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'USER', text: userText }]);
    setIsSending(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        '/api/ai-coach/chat',
        { message: userText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.data?.text) {
        setMessages((prev) => [...prev, { sender: 'COACH', text: res.data.data.text }]);
      }
    } catch (err) {
      console.error('Error sending chat message:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[480px] rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white">
          <Bot className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-sm">Interactive AI Career Mentor</h3>
          <span className="text-[10px] text-blue-400 font-mono">GROUNDED ON CANDIDATE CONTEXT</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${m.sender === 'USER' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                m.sender === 'USER' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-blue-400'
              }`}
            >
              {m.sender === 'USER' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>
            <div
              className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                m.sender === 'USER'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-slate-800/80 text-slate-200 border border-slate-800 rounded-tl-none'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input form */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-900 flex items-center gap-2">
        <input
          type="text"
          placeholder="Ask your coach anything (e.g. How do I improve my OA score?)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
