import { useState, useEffect, useCallback } from 'react';
import type { Certification } from '@/types';
import { useBulletAI } from '../ai/useBulletAI';
import type { AIMode } from '../ai/useBulletAI';
import { AIActionMenu } from '../ai/AIActionMenu';
import { AISuggestionCard } from '../ai/AISuggestionCard';

interface CertificationsSectionProps {
  data: Certification[];
  onChange: (updatedData: Certification[]) => void;
}

const generateId = () => `cert_${Math.random().toString(36).substring(2, 11)}`;

export function CertificationsSection({ data, onChange }: CertificationsSectionProps) {
  const [list, setList] = useState<Certification[]>(data || []);

  // AI state — which cert is active for AI suggestions
  const [aiBulletKey, setAiBulletKey] = useState<string | null>(null);
  const ai = useBulletAI();

  useEffect(() => {
    setList(data || []);
  }, [data]);

  const updateItem = (index: number, field: keyof Certification, value: any) => {
    const updated = [...list];
    updated[index] = { ...updated[index], [field]: value };
    setList(updated);
    onChange(updated);
  };

  const handleAdd = () => {
    const newItem: Certification = {
      _id: generateId(),
      title: '',
      issuer: '',
    };
    const updated = [...list, newItem];
    setList(updated);
    onChange(updated);
  };

  const handleDelete = (index: number) => {
    const updated = list.filter((_, i) => i !== index);
    setList(updated);
    onChange(updated);
  };

  // --- AI integration helpers ---
  const handleAIRequest = useCallback(
    (index: number, mode: AIMode) => {
      const currentText = list[index]?.title || '';
      if (!currentText.trim()) return;

      setAiBulletKey(`${index}`);
      ai.requestSuggestion(currentText, mode, 'achievement');
    },
    [list, ai]
  );

  const handleAIAccept = useCallback(
    (index: number) => {
      if (ai.suggestion) {
        updateItem(index, 'title', ai.suggestion);
      }
      ai.dismiss();
      setAiBulletKey(null);
    },
    [ai, list]
  );

  const handleAICancel = useCallback(() => {
    ai.cancel();
    setAiBulletKey(null);
  }, [ai]);

  const handleAIReject = useCallback(() => {
    ai.dismiss();
    setAiBulletKey(null);
  }, [ai]);

  return (
    <div className="space-y-8 fade-in-section">
      {/* Empty State */}
      {list.length === 0 && (
        <div className="text-center py-10 px-4 border border-dashed border-border/40 rounded-lg bg-card/5 select-none">
          <p className="text-sm font-medium text-muted-foreground/80">No certifications added yet.</p>
          <p className="text-xs text-muted-foreground/50 mt-1 max-w-xs mx-auto">
            Add your professional certifications, licenses, or course completions.
          </p>
        </div>
      )}

      {list.map((item, index) => (
        <div
          key={item._id}
          className="border border-border/40 bg-card/15 hover:bg-card/25 rounded-lg p-6 space-y-6 relative group transition-all duration-200 shadow-sm"
        >
          {/* Subtle Hover Delete Button */}
          <button
            onClick={() => handleDelete(index)}
            className="absolute top-4 right-4 p-1.5 text-muted-foreground/50 hover:text-red-500 hover:bg-red-500/10 rounded-md opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 cursor-pointer"
            title="Remove certification"
          >
            <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>

          {/* Grid fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Certification Title
              </label>
              <div className="flex items-start space-x-2">
                <input
                  type="text"
                  value={item.title || ''}
                  onChange={(e) => updateItem(index, 'title', e.target.value)}
                  placeholder="AWS Certified Solutions Architect"
                  className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <AIActionMenu
                  disabled={!(item.title && item.title.trim())}
                  isLoading={aiBulletKey === `${index}` && ai.isLoading}
                  onSelectMode={(mode) => handleAIRequest(index, mode)}
                />
              </div>
              {aiBulletKey === `${index}` && (ai.isLoading || ai.suggestion || ai.error) && (
                <AISuggestionCard
                  isLoading={ai.isLoading}
                  suggestion={ai.suggestion}
                  error={ai.error}
                  mode={ai.mode}
                  onAccept={() => handleAIAccept(index)}
                  onCancel={handleAICancel}
                  onReject={handleAIReject}
                  originalText={item.title}
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Issuer
              </label>
              <input
                type="text"
                value={item.issuer || ''}
                onChange={(e) => updateItem(index, 'issuer', e.target.value)}
                placeholder="Amazon Web Services"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Issue Date (Optional)
              </label>
              <input
                type="text"
                value={item.issueDate || ''}
                onChange={(e) => updateItem(index, 'issueDate', e.target.value)}
                placeholder="Jan 2024"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Expiration Date (Optional)
              </label>
              <input
                type="text"
                value={item.expirationDate || ''}
                onChange={(e) => updateItem(index, 'expirationDate', e.target.value)}
                placeholder="Jan 2027"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* URLs & IDs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Credential URL (Optional)
              </label>
              <input
                type="url"
                value={item.credentialUrl || ''}
                onChange={(e) => updateItem(index, 'credentialUrl', e.target.value)}
                placeholder="https://credly.com/..."
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Credential ID (Optional)
              </label>
              <input
                type="text"
                value={item.credentialId || ''}
                onChange={(e) => updateItem(index, 'credentialId', e.target.value)}
                placeholder="AWS-1234567"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>
        </div>
      ))}

      {/* Add Button */}
      <button
        onClick={handleAdd}
        className="w-full py-3 border border-dashed border-border/80 hover:border-accent hover:bg-accent/5 text-sm text-muted-foreground hover:text-accent font-medium rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Add Certification</span>
      </button>
    </div>
  );
}
export default CertificationsSection;
