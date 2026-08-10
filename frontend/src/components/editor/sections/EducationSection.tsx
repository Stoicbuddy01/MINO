import { useState, useEffect } from 'react';
import type { Education } from '@/types';

interface EducationSectionProps {
  data: Education[];
  onChange: (updatedData: Education[]) => void;
}

const generateId = () => `edu_${Math.random().toString(36).substring(2, 11)}`;

export function EducationSection({ data, onChange }: EducationSectionProps) {
  const [list, setList] = useState<Education[]>(data || []);

  useEffect(() => {
    setList(data || []);
  }, [data]);

  const updateItem = (index: number, field: keyof Education, value: any) => {
    const updated = [...list];
    updated[index] = { ...updated[index], [field]: value };
    setList(updated);
    onChange(updated);
  };

  const handleAdd = () => {
    const newItem: Education = {
      _id: generateId(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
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

  return (
    <div className="space-y-8 fade-in-section">
      {/* Empty State */}
      {list.length === 0 && (
        <div className="text-center py-10 px-4 border border-dashed border-border/40 rounded-lg bg-card/5 select-none">
          <p className="text-sm font-medium text-muted-foreground/80">No education entries yet.</p>
          <p className="text-xs text-muted-foreground/50 mt-1 max-w-xs mx-auto">
            Add details about your university degree, high school, or bootcamp training.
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
            title="Remove education"
          >
            <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>

          {/* Grid fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Institution / School
              </label>
              <input
                type="text"
                value={item.institution || ''}
                onChange={(e) => updateItem(index, 'institution', e.target.value)}
                placeholder="University of California, Berkeley"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Degree
              </label>
              <input
                type="text"
                value={item.degree || ''}
                onChange={(e) => updateItem(index, 'degree', e.target.value)}
                placeholder="B.S."
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Field of Study
              </label>
              <input
                type="text"
                value={item.field || ''}
                onChange={(e) => updateItem(index, 'field', e.target.value)}
                placeholder="Computer Science"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                GPA (Optional)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={item.gpa ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  updateItem(index, 'gpa', val ? parseFloat(val) : undefined);
                }}
                placeholder="3.85"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Date range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                Start Date
              </label>
              <input
                type="text"
                value={item.startDate || ''}
                onChange={(e) => updateItem(index, 'startDate', e.target.value)}
                placeholder="Sep 2019"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
                End Date
              </label>
              <input
                type="text"
                value={item.endDate || ''}
                onChange={(e) => updateItem(index, 'endDate', e.target.value)}
                placeholder="Jun 2023"
                className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Coursework */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1">
              Relevant Coursework (Comma-separated)
            </label>
            <input
              type="text"
              value={(item.relevantCoursework || []).join(', ')}
              onChange={(e) => {
                const val = e.target.value;
                const courses = val.split(',').map((c) => c.trim());
                updateItem(index, 'relevantCoursework', val ? courses : []);
              }}
              placeholder="Algorithms, Operating Systems, Machine Learning"
              className="w-full h-10 px-3 border border-border bg-card/50 focus:bg-card rounded-md text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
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
        <span>Add Education</span>
      </button>
    </div>
  );
}
export default EducationSection;
