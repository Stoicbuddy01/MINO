import api from './api';
import type { Resume } from '@/types';

export interface TemplateMetadata {
  id: string;
  name: string;
  description: string;
  recommendedFor: string[];
  recommendedExperienceLevel: string[];
  atsFriendly: boolean;
  atsCompatibility: 'High' | 'Moderate';
  templateVersion: string;
}

export const templateService = {
  /**
   * Fetches available templates from the backend.
   */
  async getTemplates(): Promise<TemplateMetadata[]> {
    const response = await api.get('/templates');
    return response.data?.data || [];
  },

  /**
   * Generates a preview HTML from the backend using local/in-memory resume data.
   */
  async getTemplatePreview(id: string, resume: Resume): Promise<string> {
    const response = await api.post(`/templates/${id}/preview`, resume);
    return response.data?.data?.html || '';
  },
};

export default templateService;
