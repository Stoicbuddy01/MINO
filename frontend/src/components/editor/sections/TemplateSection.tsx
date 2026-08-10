import { useState, useEffect } from 'react';
import { templateService } from '@/services/template.service';
import type { TemplateMetadata } from '@/services/template.service';

interface TemplateSectionProps {
  data: string; // Current template ID
  onChange: (templateId: string) => void;
}

export function TemplateSection({ data: currentTemplateId = 'ats-professional', onChange }: TemplateSectionProps) {
  const [templates, setTemplates] = useState<TemplateMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    templateService
      .getTemplates()
      .then((data) => {
        if (active) {
          // Cast metadata type
          setTemplates(data as any);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          console.error('Failed to load templates:', err);
          setError('Failed to load templates. Using local fallback.');
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Visual thumbnail mockups represented as CSS/HTML elements
  const renderThumbnail = (id: string) => {
    switch (id) {
      case 'ats-classic':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-serif">
            {/* Centered Name */}
            <div className="w-16 h-2 bg-neutral-800 mx-auto rounded-sm" />
            {/* Centered Subtitle */}
            <div className="w-24 h-1 bg-neutral-400 mx-auto rounded-sm" />
            <hr className="border-neutral-300" />
            {/* Section */}
            <div className="w-10 h-1.5 bg-neutral-700 rounded-sm" />
            <hr className="border-neutral-200" />
            <div className="space-y-1">
              <div className="flex justify-between">
                <div className="w-16 h-1 bg-neutral-500 rounded-sm" />
                <div className="w-8 h-1 bg-neutral-400 rounded-sm" />
              </div>
              <div className="w-full h-1 bg-neutral-300 rounded-sm" />
              <div className="w-5/6 h-1 bg-neutral-300 rounded-sm" />
            </div>
          </div>
        );
      case 'software-engineer-pro':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-sans">
            {/* Left Header */}
            <div className="flex justify-between items-start">
              <div>
                <div className="w-16 h-2 bg-neutral-800 rounded-sm" />
                <div className="w-12 h-1 bg-teal-600 rounded-sm mt-1" />
              </div>
              <div className="w-8 h-1 bg-neutral-400 rounded-sm" />
            </div>
            {/* Prominent Skills Section first */}
            <div className="border-t border-teal-200 pt-1 flex flex-wrap gap-1">
              <div className="w-6 h-2 bg-teal-50 border border-teal-200 rounded-sm" />
              <div className="w-8 h-2 bg-teal-50 border border-teal-200 rounded-sm" />
              <div className="w-5 h-2 bg-teal-50 border border-teal-200 rounded-sm" />
            </div>
            {/* Experience Section */}
            <div className="border-t border-neutral-100 pt-1 space-y-1">
              <div className="flex justify-between">
                <div className="w-14 h-1.5 bg-neutral-700 rounded-sm" />
                <div className="w-6 h-1 bg-neutral-400 rounded-sm" />
              </div>
              <div className="w-full h-1 bg-neutral-300 rounded-sm" />
            </div>
          </div>
        );
      case 'frontend-developer':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-sans">
            {/* Indigo border left */}
            <div className="border-l-2 border-indigo-600 pl-1.5">
              <div className="w-16 h-2 bg-neutral-800 rounded-sm" />
              <div className="w-14 h-1 bg-indigo-200 rounded-sm mt-1" />
            </div>
            {/* Profile Summary */}
            <div className="space-y-1">
              <div className="w-full h-1.5 bg-neutral-200 rounded-sm" />
              <div className="w-4/5 h-1.5 bg-neutral-200 rounded-sm" />
            </div>
            {/* Experience Title */}
            <div className="border-b border-neutral-200 pb-0.5 mt-1">
              <div className="w-12 h-1.5 bg-indigo-600 rounded-sm" />
            </div>
            <div className="space-y-1">
              <div className="w-16 h-1 bg-neutral-500 rounded-sm" />
              <div className="w-full h-1 bg-neutral-300 rounded-sm" />
            </div>
          </div>
        );
      case 'student-fresher':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-sans">
            {/* Name */}
            <div className="w-16 h-2 bg-neutral-800 rounded-sm" />
            <div className="w-24 h-1 bg-neutral-400 rounded-sm" />
            {/* Education First */}
            <div className="border-t border-blue-400 pt-1 space-y-1">
              <div className="w-10 h-1.5 bg-blue-600 rounded-sm" />
              <div className="flex justify-between">
                <div className="w-20 h-1 bg-neutral-700 rounded-sm" />
                <div className="w-6 h-1 bg-neutral-400 rounded-sm" />
              </div>
            </div>
            {/* Projects */}
            <div className="border-t border-neutral-100 pt-1 space-y-1">
              <div className="w-8 h-1.5 bg-blue-600 rounded-sm" />
              <div className="w-5/6 h-1 bg-neutral-300 rounded-sm" />
            </div>
          </div>
        );
      case 'data-analyst':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-sans">
            {/* Header with blue border */}
            <div className="border-b-2 border-sky-500 pb-1 flex justify-between items-center">
              <div className="w-16 h-2.5 bg-neutral-800 rounded-sm" />
              <div className="w-10 h-1 bg-neutral-400 rounded-sm" />
            </div>
            {/* Skills/Tools */}
            <div className="space-y-1 mt-1">
              <div className="w-14 h-1.5 bg-sky-600 rounded-sm" />
              <div className="w-full h-1 bg-neutral-300 rounded-sm" />
            </div>
            {/* Experience */}
            <div className="border-t border-neutral-100 pt-1 space-y-1">
              <div className="flex justify-between">
                <div className="w-16 h-1.5 bg-neutral-700 rounded-sm" />
                <div className="w-6 h-1 bg-neutral-400 rounded-sm" />
              </div>
            </div>
          </div>
        );
      case 'executive-leadership':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-serif">
            {/* Centered burgundy name */}
            <div className="w-20 h-2 bg-rose-900 mx-auto rounded-sm" />
            <div className="w-28 h-1 bg-neutral-400 mx-auto rounded-sm mt-0.5" />
            <hr className="border-rose-200 mt-1" />
            {/* Executive Summary left border */}
            <div className="border-l border-rose-900 pl-1 py-0.5 my-1">
              <div className="w-full h-1 bg-neutral-400 rounded-sm" />
              <div className="w-5/6 h-1 bg-neutral-400 rounded-sm mt-0.5" />
            </div>
            {/* Experience */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <div className="w-14 h-1 bg-rose-900 rounded-sm" />
                <div className="w-6 h-1 bg-neutral-400 rounded-sm" />
              </div>
            </div>
          </div>
        );
      case 'minimal-premium':
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-3 space-y-2 select-none font-sans">
            {/* Spacious Header */}
            <div className="w-18 h-1.5 bg-neutral-800 rounded-sm tracking-widest" />
            <div className="w-24 h-1 bg-neutral-300 rounded-sm" />
            {/* Experience Section */}
            <div className="border-t border-neutral-100 pt-1.5 space-y-1">
              <div className="flex justify-between">
                <div className="w-12 h-1 bg-neutral-700 rounded-sm" />
                <div className="w-6 h-1 bg-neutral-300 rounded-sm" />
              </div>
              <div className="w-full h-0.5 bg-neutral-200 rounded-sm" />
            </div>
          </div>
        );
      case 'ats-professional':
      default:
        return (
          <div className="w-full h-24 bg-white border border-border rounded flex flex-col p-2 space-y-1.5 select-none font-sans">
            {/* Left Header */}
            <div className="w-16 h-2.5 bg-blue-900 rounded-sm" />
            <div className="w-24 h-1 bg-neutral-400 rounded-sm" />
            {/* Profile summary */}
            <div className="w-full h-1 bg-neutral-300 rounded-sm" />
            {/* Section */}
            <div className="border-b-2 border-blue-900 pb-0.5">
              <div className="w-12 h-1.5 bg-blue-900 rounded-sm" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <div className="w-16 h-1 bg-neutral-700 rounded-sm" />
                <div className="w-6 h-1 bg-neutral-400 rounded-sm" />
              </div>
            </div>
          </div>
        );
    }
  };

  const localFallbackTemplates: TemplateMetadata[] = [
    {
      id: 'ats-professional',
      name: 'ATS Professional',
      description: 'Sleek, contemporary design with strong typography and clean spacing. Best for most job seekers.',
      recommendedFor: ['General Business', 'Operations', 'Project Management'],
      recommendedExperienceLevel: ['Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'ats-classic',
      name: 'ATS Classic',
      description: 'Traditional, single-column design using Times New Roman. Highly readable and standard.',
      recommendedFor: ['Finance', 'Legal', 'Academia', 'Corporate'],
      recommendedExperienceLevel: ['Student', 'Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'software-engineer-pro',
      name: 'Software Engineer Pro',
      description: 'Optimized for technical and software engineering roles. Showcases projects and languages.',
      recommendedFor: ['Software Engineer', 'Backend Developer', 'Full Stack Developer'],
      recommendedExperienceLevel: ['Student', 'Entry Level', 'Mid Level'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'frontend-developer',
      name: 'Frontend Developer',
      description: 'Creative layout with refined typography and indigo accents. Ideal for frontend roles.',
      recommendedFor: ['Frontend Developer', 'UI/UX Designer', 'Mobile Developer'],
      recommendedExperienceLevel: ['Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'student-fresher',
      name: 'Student / Fresher',
      description: 'Highlights education, coursework, and personal projects first. Tailored for graduates.',
      recommendedFor: ['Recent Graduate', 'Intern', 'Student'],
      recommendedExperienceLevel: ['Student', 'Entry Level'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'data-analyst',
      name: 'Data Analyst',
      description: 'Highlights analytical tools, databases, certifications, and quantitative accomplishments.',
      recommendedFor: ['Data Analyst', 'Data Scientist', 'BI Analyst'],
      recommendedExperienceLevel: ['Entry Level', 'Mid Level', 'Senior'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'executive-leadership',
      name: 'Executive / Leadership',
      description: 'Elegant serif headings. Highlight high-impact achievements and leadership scope.',
      recommendedFor: ['Manager', 'Director', 'VP', 'C-Level'],
      recommendedExperienceLevel: ['Senior', 'Executive'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
    {
      id: 'minimal-premium',
      name: 'Minimal Premium',
      description: 'Spacious, elegant, ultra-clean black and white design with a premium feel.',
      recommendedFor: ['Product Manager', 'Consultant', 'Senior Professional'],
      recommendedExperienceLevel: ['Mid Level', 'Senior', 'Executive'],
      atsFriendly: true,
      atsCompatibility: 'High',
      templateVersion: '1.0.0',
    },
  ];

  const listToUse = templates.length > 0 ? templates : localFallbackTemplates;

  if (isLoading && templates.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <svg className="animate-spin h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="text-xs bg-amber-500/10 text-amber-500 p-2.5 rounded-lg border border-amber-500/25">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {listToUse.map((tmpl) => {
          const isSelected = currentTemplateId === tmpl.id;
          return (
            <div
              key={tmpl.id}
              onClick={() => onChange(tmpl.id)}
              className={`group border rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-md ${
                isSelected
                  ? 'border-accent bg-accent/5 ring-2 ring-accent/30'
                  : 'border-border bg-card/40 hover:border-border-hover'
              }`}
            >
              {/* Thumbnail Representation */}
              <div className="p-3 bg-muted/40 border-b border-border/60">
                {renderThumbnail(tmpl.id)}
              </div>

              {/* Card Meta Content */}
              <div className="p-4 space-y-2.5 text-left">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm text-foreground group-hover:text-accent transition-colors">
                    {tmpl.name}
                  </h3>
                  
                  {/* ATS Compatibility Badge */}
                  <div className="flex items-center space-x-1 text-[10px] font-bold text-green-600 bg-green-500/10 px-1.5 py-0.5 rounded">
                    <span>★★★★★</span>
                    <span>ATS Friendly</span>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2">
                  {tmpl.description}
                </p>

                {/* Tags Info */}
                <div className="space-y-1.5 pt-1 border-t border-border/40 text-[11px]">
                  <div>
                    <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[9px]">Best For: </span>
                    <span className="text-foreground">{tmpl.recommendedFor.slice(0, 2).join(', ')}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[9px]">Exp Level: </span>
                    <span className="text-foreground">{tmpl.recommendedExperienceLevel.join(', ')}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TemplateSection;
