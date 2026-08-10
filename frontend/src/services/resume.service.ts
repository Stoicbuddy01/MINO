import api from './api';
import type { Resume, CreateResumeRequest, UpdateResumeRequest } from '@/types';

export const resumeService = {
  async getResumes(): Promise<Resume[]> {
    const response = await api.get('/resumes');
    return response.data?.data || [];
  },

  async getResume(id: string): Promise<Resume> {
    const response = await api.get(`/resumes/${id}`);
    return response.data?.data;
  },

  async createResume(request: CreateResumeRequest): Promise<Resume> {
    const response = await api.post('/resumes', request);
    return response.data?.data;
  },

  async updateResume(id: string, request: UpdateResumeRequest): Promise<Resume> {
    const response = await api.patch(`/resumes/${id}`, request);
    return response.data?.data;
  },

  async deleteResume(id: string): Promise<void> {
    await api.delete(`/resumes/${id}`);
  },

  async importResume(file: File): Promise<Resume> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/resumes/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data?.data;
  },
};
