import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dsaPrepApi } from '@/services/dsaPrepApi';
import type { IDSAReport, ExperienceLevel, QuestionStatus, IUserQuestionHistory } from '@/services/dsaPrepApi';

export function useGenerateDSAPrep() {
  const queryClient = useQueryClient();

  return useMutation<
    IDSAReport,
    Error,
    {
      resumeId: string;
      targetCompany: string;
      targetRole: string;
      experienceLevel: ExperienceLevel;
      jobDescription?: string;
      sourceInterviewPrepId?: string | null;
      sourceCareerGapId?: string | null;
      forceGenerate?: boolean;
    }
  >({
    mutationFn: (input) => dsaPrepApi.generate(input),
    onSuccess: (data) => {
      queryClient.setQueryData(['dsaReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['dsaReport'] });
    },
  });
}

export function useDSAPrepReport(id: string | undefined) {
  return useQuery<IDSAReport | null>({
    queryKey: ['dsaReport', id],
    queryFn: () => (id ? dsaPrepApi.getReport(id) : null),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useGenerateNextSet() {
  const queryClient = useQueryClient();

  return useMutation<IDSAReport, Error, string>({
    mutationFn: (reportId) => dsaPrepApi.generateNextSet(reportId),
    onSuccess: (data) => {
      queryClient.setQueryData(['dsaReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['dsaHistory'] });
    },
  });
}

export function useTopicPractice() {
  const queryClient = useQueryClient();

  return useMutation<IDSAReport, Error, { reportId: string; topic: string }>({
    mutationFn: (input) => dsaPrepApi.generateTopicPractice(input),
    onSuccess: (data) => {
      queryClient.setQueryData(['dsaReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['dsaHistory'] });
    },
  });
}

export function useCompanyPractice() {
  const queryClient = useQueryClient();

  return useMutation<IDSAReport, Error, { reportId: string }>({
    mutationFn: (input) => dsaPrepApi.generateCompanyPractice(input),
    onSuccess: (data) => {
      queryClient.setQueryData(['dsaReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['dsaHistory'] });
    },
  });
}

export function useUpdateQuestionStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    IDSAReport,
    Error,
    { reportId: string; questionTitle: string; status: QuestionStatus }
  >({
    mutationFn: ({ reportId, questionTitle, status }) =>
      dsaPrepApi.updateQuestionStatus(reportId, questionTitle, status),
    onSuccess: (data) => {
      queryClient.setQueryData(['dsaReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['dsaHistory'] });
    },
  });
}

export function useDSAHistory() {
  return useQuery<IUserQuestionHistory[], Error>({
    queryKey: ['dsaHistory'],
    queryFn: () => dsaPrepApi.getHistory(),
    staleTime: 30 * 1000,
  });
}
