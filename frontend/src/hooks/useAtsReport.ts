import { useQuery } from '@tanstack/react-query';
import { atsService } from '@/services/ats.service';
import type { IAtsReport } from '@/services/ats.service';

export function useAtsReport(resumeId: string | undefined) {
  return useQuery<IAtsReport | null>({
    queryKey: ['atsReport', resumeId],
    queryFn: () => (resumeId ? atsService.getLatestReport(resumeId) : null),
    enabled: !!resumeId,
    staleTime: 5 * 60 * 1000,
  });
}
