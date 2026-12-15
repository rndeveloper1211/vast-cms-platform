import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import type {CmsApi} from '../api/client';

export function useCmsSnapshot(api: CmsApi, enabled = true) {
  return useQuery({
    queryKey: ['cms', 'snapshot'],
    queryFn: api.snapshot,
    enabled,
  });
}

export function useRecordCollection(api: CmsApi) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.recordCollection(id),
    onSuccess: data => {
      queryClient.setQueryData(['cms', 'snapshot'], data);
    },
  });
}

export function useSubmitHandover(api: CmsApi) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({collectionIds, expectedAmount}: {collectionIds: string[]; expectedAmount?: number}) =>
      api.submitHandover(collectionIds, expectedAmount),
    onSuccess: data => {
      queryClient.setQueryData(['cms', 'snapshot'], data);
    },
  });
}
