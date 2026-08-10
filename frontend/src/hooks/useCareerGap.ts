import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { careerGapApi } from '@/services/careerGapApi';
import type { ICareerGapReport, ICareerGoal } from '@/services/careerGapApi';

export function useGenerateCareerGap() {
  const queryClient = useQueryClient();

  return useMutation<ICareerGapReport, Error, { resumeId: string; careerGoal: ICareerGoal }>({
    mutationFn: ({ resumeId, careerGoal }) => careerGapApi.generate(resumeId, careerGoal),
    onSuccess: (data) => {
      queryClient.setQueryData(['careerGapReport', data._id], data);
      queryClient.invalidateQueries({ queryKey: ['careerGapReport', data.resumeId] });
    },
  });
}

export function useCareerGapReport(id: string | undefined) {
  return useQuery<ICareerGapReport | null>({
    queryKey: ['careerGapReport', id],
    queryFn: () => (id ? careerGapApi.getReport(id) : null),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
