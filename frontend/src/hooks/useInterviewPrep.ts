import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewPrepApi } from '@/services/interviewPrepApi';
import type { IInterviewPrepReport } from '@/services/interviewPrepApi';

export function useGenerateInterviewPrep() {
  const queryClient = useQueryClient();

  return useMutation<IInterviewPrepReport, Error, { resumeId: string; jobDescription: string; forceGenerate?: boolean }>({
    mutationFn: ({ resumeId, jobDescription, forceGenerate }) => interviewPrepApi.generate(resumeId, jobDescription, forceGenerate),
    onSuccess: (data) => {
      queryClient.setQueryData(['interviewPrepReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['interviewPrepReport', data.resumeId] });
    },
  });
}

export function useInterviewPrepReport(id: string | undefined) {
  return useQuery<IInterviewPrepReport | null>({
    queryKey: ['interviewPrepReport', id],
    queryFn: () => (id ? interviewPrepApi.getReport(id) : null),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
