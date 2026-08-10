import React, { useState } from 'react';
import { Clock, Code, Send, CheckCircle } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export const OAPlayerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock active assessment question payload
  const questions = [
    {
      id: 'q_g1',
      type: 'CODING',
      title: 'Maximized Path Sum in Graph with Constraints',
      description: 'Given a directed weighted graph, find the path of maximum total sum visiting at most K nodes with unique colors.',
      initialCode: 'function maxPathSum(graph, K) {\n  // Write your code here\n  return 0;\n}',
    },
    {
      id: 'q_g2',
      type: 'CODING',
      title: 'Subarray XOR Target Queries',
      description: 'Process Q range queries returning the minimum subarray XOR sum matching target T.',
      initialCode: 'function minSubarrayXOR(arr, queries) {\n  return [];\n}',
    },
  ];

  const currentQ = questions[activeQuestionIdx];

  const handleCodeChange = (val: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `/api/oa-platform/session/${id}/submit`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.data) {
        navigate(`/oa-platform/results/${id}`);
      }
    } catch (err) {
      console.error('Error submitting assessment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Session Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-sm">Google Online Assessment Player</h2>
            <span className="text-[10px] text-slate-400 font-mono">SESSION ID: {id}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono font-bold">
            <Clock className="w-4 h-4" />
            <span>89:45 REMAINING</span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Evaluating...' : 'Submit Assessment'}</span>
          </button>
        </div>
      </div>

      {/* Editor & Question Container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Question Spec */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setActiveQuestionIdx(idx)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  activeQuestionIdx === idx
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Q{idx + 1}
              </button>
            ))}
          </div>

          <h3 className="text-lg font-bold text-slate-100">{currentQ.title}</h3>
          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{currentQ.description}</p>
        </div>

        {/* Code Editor */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col space-y-3">
          <span className="text-xs font-mono font-bold text-slate-400">JAVASCRIPT EDITOR</span>
          <textarea
            value={answers[currentQ.id] || currentQ.initialCode}
            onChange={(e) => handleCodeChange(e.target.value)}
            className="flex-1 min-h-[360px] p-4 rounded-2xl bg-slate-950 font-mono text-xs text-emerald-400 border border-slate-800 focus:outline-none focus:border-blue-500/50 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};

export default OAPlayerPage;
