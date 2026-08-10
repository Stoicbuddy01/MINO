import api from './api';
import type { Resume } from '@/types';

export const exportService = {
  /**
   * Sends the current resume editor state to the backend to generate a PDF.
   * Returns a promise containing the PDF content as a Blob.
   */
  async exportPdf(templateId: string, resume: Resume): Promise<Blob> {
    const response = await api.post('/export/pdf', { templateId, resume }, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default exportService;
