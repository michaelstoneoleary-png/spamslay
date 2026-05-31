import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi, type User } from '../lib/api';

export function useMe() {
  return useQuery<User>({
    queryKey: ['me'],
    queryFn: () => authApi.me().then((r) => r.data),
    retry: false,
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      qc.clear();
      window.location.href = '/login';
    },
  });
}
