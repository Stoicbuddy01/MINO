import { useState, useEffect, useMemo } from 'react';
import type { SkillCategory, AtsAnnotation } from '@/types';
import { AtsAnnotationIndicator } from '../AtsAnnotationIndicator';

interface SkillsSectionProps {
  data: SkillCategory[];
  onChange: (updatedData: SkillCategory[]) => void;
  annotations?: AtsAnnotation[];
  onJumpToSection?: (sectionId: string) => void;
}

const generateId = () => `skill_${Math.random().toString(36).substring(2, 11)}`;

export function SkillsSection({ data, onChange, annotations, onJumpToSection }: SkillsSectionProps) {
  const [list, setList] = useState<SkillCategory[]>(data || []);

  useEffect(() => {
    setList(data || []);
  }, [data]);

  const updateItem = (index: number, field: keyof SkillCategory, value: any) => {
    const fieldName = field as string;
    if (fieldName === '__proto__' || fieldName === 'constructor' || fieldName === 'prototype') return;
    const updated = list.map((item, i) => {
      if (i !== index) return item;
      const newItem = { ...item };
      Reflect.set(newItem, field, value);
      return newItem;
    });
    setList(updated);
    onChange(updated);
  };

  const handleAdd = () => {
    const newItem: SkillCategory = {
      _id: generateId(),
      name: '',
      skills: [],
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

  // Memoize skill annotations for O(1) lookups
  const skillAnnotations = useMemo(() => {
    if (!annotations) return [];
    // Only show generic skill annotations at the top level
    return annotations.filter((a) => a.elementId === 'skills');
  }, [annotations]);

  return (
    <div className="space-y-8 fade-in-section">
      {/* Skill annotations warnings derived from AtsReport.annotations */}
      {skillAnnotations.map((ann) => (
        <div key={ann.id} className="flex items-center gap-2.5 p-3 rounded-lg border border-border/60 bg-card/40 text-xs select-none">
          <span className="font-extrabold text-muted-foreground uppercase tracking-wider">ATS Signal:</span>
          <AtsAnnotationIndicator
            annotation={ann}
            onJumpToSection={onJumpToSection}
          />
          <span className="font-medium text-foreground">{ann.reason}</span>
        </div>
      ))}

      {/* Empty State */}
      {list.length === 0 && (
        <div className="text-center py-10 px-4 border border-dashed border-border/40 rounded-lg bg-card/5 select-none">
          <p className="text-sm font-medium text-muted-foreground/80">No skill categories added yet.</p>
          <p className="text-xs text-muted-foreground/50 mt-1 max-w-xs mx-auto">
            Group your skills into categories like languages, frameworks, databases, or tools.
          </p>
        </div>
      )}

      {list.map((item, index) => {
        const categoryAnnotation = annotations?.find(a => a.elementId === item._id);
        return (
          <div
            key={item._id}
            className={"border rounded-lg p-6 space-y-6 relative group transition-all duration-200 shadow-sm " + (
              categoryAnnotation
                ? categoryAnnotation.status === 'red'
                  ? 'border-red-500/35 bg-red-500/5 dark:bg-red-950/15'
                  : categoryAnnotation.status === 'yellow'
                    ? 'border-yellow-500/35 bg-yellow-500/5 dark:bg-yellow-950/15'
                    : 'border-green-500/35 bg-green-500/5 dark:bg-green-950/15'
                : 'border-border/40 bg-card/15 hover:bg-card/25'
            )}
          >
            {/* Subtle Hover Delete Button */}
            <button
              onClick={() => handleDelete(index)}
              className="absolute top-4 right-4 p-1.5 text-muted-foreground/50 hover:text-red-500 hover:bg-red-500/10 rounded-md opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 cursor-pointer"
              title="Remove category"
            >
              <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-1">
                <div className="flex items-center gap-2 mb-1">
                  <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
                    Category Name
                  </label>
                  {categoryAnnotation && (
                    <AtsAnnotationIndicator
                      annotation={categoryAnnotation}
                      onJumpToSection={onJumpToSection}
                    />
                  )}
                </div>
              <input
                type="text"
                value={item.name || ''}
                onChange={(e) => updateItem(index, 'name', e.target.value)}
                placeholder="Languages"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Skills (Comma-separated)
              </label>
              <input
                type="text"
                value={(item.skills || []).join(', ')}
                onChange={(e) => {
                  const val = e.target.value;
                  const skillsList = val.split(',').map((s) => s.trim());
                  updateItem(index, 'skills', val ? skillsList : []);
                }}
                placeholder="TypeScript, Python, Go, Rust"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
          </div>
        </div>
      </div>
    );
  })}

      {/* Add Button */}
      <button
        onClick={handleAdd}
        className="w-full py-3 border border-dashed border-border/80 hover:border-accent hover:bg-accent/5 text-sm text-muted-foreground hover:text-accent font-medium rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Add Skills Category</span>
      </button>
    </div>
  );
}
export default SkillsSection;
