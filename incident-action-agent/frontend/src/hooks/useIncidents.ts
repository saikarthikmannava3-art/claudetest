import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { incidentApi } from '../services/api';
import type { Incident } from '../types/incident';

export const useIncidents = (params?: { status?: string; severity?: string; limit?: number }) => {
  return useQuery({
    queryKey: ['incidents', params],
    queryFn: () => incidentApi.getAll(params),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

export const useIncident = (id: string) => {
  return useQuery({
    queryKey: ['incident', id],
    queryFn: () => incidentApi.getById(id),
    enabled: !!id,
    refetchInterval: 10000, // Refetch every 10 seconds for live updates
  });
};

export const useIncidentMetrics = (timeRange?: string) => {
  return useQuery({
    queryKey: ['incident-metrics', timeRange],
    queryFn: () => incidentApi.getMetrics(timeRange),
    refetchInterval: 60000, // Refetch every minute
  });
};

export const useCreateIncident = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (incident: Partial<Incident>) => incidentApi.create(incident),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['incident-metrics'] });
    },
  });
};

export const useUpdateIncidentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      incidentApi.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['incident', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['incident-metrics'] });
    },
  });
};

export const useExecuteAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ incidentId, actionId }: { incidentId: string; actionId: string }) =>
      incidentApi.executeAction(incidentId, actionId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['incident', variables.incidentId] });
    },
  });
};

export const usePostmortem = (incidentId: string) => {
  return useQuery({
    queryKey: ['postmortem', incidentId],
    queryFn: () => incidentApi.getPostmortem(incidentId),
    enabled: !!incidentId,
  });
};

export const useGeneratePostmortem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (incidentId: string) => incidentApi.generatePostmortem(incidentId),
    onSuccess: (_, incidentId) => {
      queryClient.invalidateQueries({ queryKey: ['postmortem', incidentId] });
    },
  });
};
