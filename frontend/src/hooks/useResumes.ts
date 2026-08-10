import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resumeService } from '../services/resume.service';
import type { CreateResumeRequest, Resume, UpdateResumeRequest } from '@/types';

export function useResumes() {
  return useQuery<Resume[]>({
    queryKey: ['resumes'],
    queryFn: () => resumeService.getResumes(),
  });
}

export function useResume(id: string) {
  return useQuery<Resume>({
    queryKey: ['resume', id],
    queryFn: () => resumeService.getResume(id),
    enabled: !!id,
  });
}

export function useCreateResume() {
  const queryClient = useQueryClient();

  return useMutation<Resume, Error, CreateResumeRequest>({
    mutationFn: (request) => resumeService.createResume(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}

export function useUpdateResume() {
  const queryClient = useQueryClient();

  return useMutation<
    Resume,
    Error,
    { id: string; data: UpdateResumeRequest },
    { previousResume: Resume | undefined }
  >({
    mutationFn: ({ id, data }) => resumeService.updateResume(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['resume', id] });
      await queryClient.cancelQueries({ queryKey: ['resumes'] });

      const previousResume = queryClient.getQueryData<Resume>(['resume', id]);

      if (previousResume) {
        queryClient.setQueryData<Resume>(['resume', id], {
          ...previousResume,
          ...data,
          personalInfo: data.personalInfo
            ? { ...previousResume.personalInfo, ...data.personalInfo }
            : previousResume.personalInfo,
          version: previousResume.version + 1,
          updatedAt: new Date().toISOString(),
        } as Resume);
      }

      return { previousResume };
    },
    onError: (_err, { id }, context) => {
      if (context?.previousResume) {
        queryClient.setQueryData(['resume', id], context.previousResume);
      }
    },
    onSuccess: (updatedResume, { id }) => {
      queryClient.setQueryData(['resume', id], updatedResume);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => resumeService.deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}

export function useImportResume() {
  const queryClient = useQueryClient();

  return useMutation<Resume, Error, File>({
    mutationFn: (file) => resumeService.importResume(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}
