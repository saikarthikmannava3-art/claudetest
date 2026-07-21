import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { qualityApi } from '../services/api';

export const useOverallQuality = () => {
  return useQuery({
    queryKey: ['quality-overall'],
    queryFn: () => qualityApi.getOverall(),
    refetchInterval: 300000, // Refetch every 5 minutes
  });
};

export const useServiceQuality = (serviceName: string) => {
  return useQuery({
    queryKey: ['service-quality', serviceName],
    queryFn: () => qualityApi.getServiceQuality(serviceName),
    enabled: !!serviceName,
  });
};

export const useAllServicesQuality = () => {
  return useQuery({
    queryKey: ['services-quality'],
    queryFn: () => qualityApi.getAllServicesQuality(),
    refetchInterval: 300000, // Refetch every 5 minutes
  });
};

export const useAlertQuality = () => {
  return useQuery({
    queryKey: ['alert-quality'],
    queryFn: () => qualityApi.getAlertQuality(),
    refetchInterval: 300000,
  });
};

export const useLogQuality = () => {
  return useQuery({
    queryKey: ['log-quality'],
    queryFn: () => qualityApi.getLogQuality(),
    refetchInterval: 300000,
  });
};

export const useTriggerScan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectKey: string) => qualityApi.triggerScan(projectKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services-quality'] });
      queryClient.invalidateQueries({ queryKey: ['quality-overall'] });
    },
  });
};
