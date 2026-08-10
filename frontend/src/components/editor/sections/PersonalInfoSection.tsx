import { useState, useEffect, useCallback, useMemo } from 'react';
import type { PersonalInfo, AtsAnnotation } from '@/types';
import { useBulletAI } from '../ai/useBulletAI';
import type { AIMode } from '../ai/useBulletAI';
import { AIActionMenu } from '../ai/AIActionMenu';
import { AISuggestionCard } from '../ai/AISuggestionCard';
import { AtsAnnotationIndicator } from '../AtsAnnotationIndicator';

interface PersonalInfoSectionProps {
  data: PersonalInfo;
  onChange: (updatedData: PersonalInfo) => void;
  annotations?: AtsAnnotation[];
  onJumpToSection?: (sectionId: string) => void;
}

export function PersonalInfoSection({ data, onChange, annotations, onJumpToSection }: PersonalInfoSectionProps) {
  const defaultData: PersonalInfo = {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    profileUrl: '',
    summary: '',
  };

  const [localData, setLocalData] = useState<PersonalInfo>(data || defaultData);
  const ai = useBulletAI();

  // Memoize summary annotation for O(1) lookup
  const summaryAnnotation = useMemo(() => {
    if (!annotations) return null;
    return annotations.find(
      (a) => a.elementId === 'summary' || a.elementType === 'summary'
    ) || null;
  }, [annotations]);

  useEffect(() => {
    setLocalData(data || defaultData);
  }, [data]);

  const handleChange = (field: keyof PersonalInfo, value: string) => {
    const updated = { ...localData, [field]: value };
    setLocalData(updated);
    onChange(updated);
  };

  // --- AI integration helpers ---
  const handleAIRequest = useCallback(
    (mode: AIMode) => {
      const currentText = localData.summary || '';
      if (!currentText.trim()) return;

      ai.requestSuggestion(currentText, mode, 'summary');
    },
    [localData.summary, ai]
  );

  const handleAIAccept = useCallback(() => {
    if (ai.suggestion) {
      handleChange('summary', ai.suggestion);
    }
    ai.dismiss();
  }, [ai, localData]);

  const handleAICancel = useCallback(() => {
    ai.cancel();
  }, [ai]);

  const handleAIReject = useCallback(() => {
    ai.dismiss();
  }, [ai]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={localData.fullName || ''}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder="John Doe"
            className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground placeholder-muted-foreground/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={localData.email || ''}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="john.doe@example.com"
            className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground placeholder-muted-foreground/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            Phone Number
          </label>
          <input
            type="text"
            value={localData.phone || ''}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+1 (555) 000-0000"
            className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground placeholder-muted-foreground/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            Location
          </label>
          <input
            type="text"
            value={localData.location || ''}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="San Francisco, CA"
            className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground placeholder-muted-foreground/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
          Profile Link (LinkedIn, Portfolio, etc.)
        </label>
        <input
          type="url"
          value={localData.profileUrl || ''}
          onChange={(e) => handleChange('profileUrl', e.target.value)}
          placeholder="https://linkedin.com/in/johndoe"
          className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground placeholder-muted-foreground/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className={`border rounded-xl p-4 transition-all duration-200 ${
        summaryAnnotation
          ? summaryAnnotation.status === 'red'
            ? 'border-red-500/35 bg-red-500/5 dark:bg-red-950/15'
            : summaryAnnotation.status === 'yellow'
              ? 'border-yellow-500/35 bg-yellow-500/5 dark:bg-yellow-950/15'
              : 'border-green-500/35 bg-green-500/5 dark:bg-green-950/15'
          : 'border-transparent bg-transparent'
      }`}>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center space-x-2">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Professional Summary
            </label>
            {summaryAnnotation && (
              <AtsAnnotationIndicator
                annotation={summaryAnnotation}
                onJumpToSection={onJumpToSection}
              />
            )}
          </div>
          <AIActionMenu
            disabled={!(localData.summary && localData.summary.trim())}
            isLoading={ai.isLoading}
            onSelectMode={handleAIRequest}
          />
        </div>
        <textarea
          value={localData.summary || ''}
          onChange={(e) => handleChange('summary', e.target.value)}
          placeholder="A brief overview of your professional background and key strengths..."
          rows={3}
          className={`w-full p-3 border rounded-md text-foreground placeholder-muted-foreground/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent resize-y min-h-[80px] transition-colors ${
            summaryAnnotation
              ? 'border-transparent bg-transparent focus:ring-0 focus:bg-transparent shadow-none'
              : 'border-border bg-card/50 focus:bg-card'
          }`}
        />
      </div>

        {(ai.isLoading || ai.suggestion || ai.error) && (
          <AISuggestionCard
            isLoading={ai.isLoading}
            suggestion={ai.suggestion}
            error={ai.error}
            mode={ai.mode}
            onAccept={handleAIAccept}
            onCancel={handleAICancel}
            onReject={handleAIReject}
            originalText={localData.summary}
          />
        )}
    </div>
  );
}
export default PersonalInfoSection;
