import axios from 'axios';
import type { Incident, IncidentMetrics, Postmortem } from '../types/incident';
import type { ServiceQuality, OverallQuality, AlertQuality, LogQuality } from '../types/quality';
import {
  mockIncidents,
  mockMetrics,
  mockOverallQuality,
  mockServicesQuality,
  mockAlertQuality,
  mockLogQuality,
} from '../mocks/mockData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false'; // Default to true

// Helper to simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth tokens
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Incident API
export const incidentApi = {
  // Get all incidents
  getAll: async (params?: { status?: string; severity?: string; limit?: number }) => {
    if (USE_MOCK_DATA) {
      await delay(300);
      let filtered = [...mockIncidents];

      if (params?.status) {
        filtered = filtered.filter((inc) => inc.status === params.status);
      }
      if (params?.severity) {
        filtered = filtered.filter((inc) => inc.severity === params.severity);
      }
      if (params?.limit) {
        filtered = filtered.slice(0, params.limit);
      }

      return filtered;
    }

    const { data } = await api.get<Incident[]>('/incidents', { params });
    return data;
  },

  // Get incident by ID
  getById: async (id: string) => {
    if (USE_MOCK_DATA) {
      await delay(200);
      const incident = mockIncidents.find((inc) => inc.id === id);
      if (!incident) {
        throw new Error('Incident not found');
      }
      return incident;
    }

    const { data } = await api.get<Incident>(`/incidents/${id}`);
    return data;
  },

  // Create manual incident
  create: async (incident: Partial<Incident>) => {
    if (USE_MOCK_DATA) {
      await delay(500);
      const newIncident: Incident = {
        id: `inc-${Date.now()}`,
        title: incident.title || '',
        description: incident.description || '',
        severity: incident.severity || 'medium',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        service: incident.service || '',
        owner: incident.owner || '',
        alert: incident.alert!,
        logs: [],
        recent_deployments: [],
        related_tickets: [],
      };
      mockIncidents.unshift(newIncident);
      return newIncident;
    }

    const { data } = await api.post<Incident>('/incidents', incident);
    return data;
  },

  // Update incident status
  updateStatus: async (id: string, status: string) => {
    if (USE_MOCK_DATA) {
      await delay(300);
      const incident = mockIncidents.find((inc) => inc.id === id);
      if (!incident) {
        throw new Error('Incident not found');
      }
      incident.status = status as any;
      incident.updated_at = new Date().toISOString();
      return incident;
    }

    const { data } = await api.patch<Incident>(`/incidents/${id}/status`, { status });
    return data;
  },

  // Execute suggested action
  executeAction: async (incidentId: string, actionId: string) => {
    if (USE_MOCK_DATA) {
      await delay(1000);
      return { success: true, message: 'Action executed successfully' };
    }

    const { data } = await api.post(`/incidents/${incidentId}/actions/${actionId}/execute`);
    return data;
  },

  // Get incident metrics
  getMetrics: async (timeRange?: string) => {
    if (USE_MOCK_DATA) {
      await delay(400);
      return mockMetrics;
    }

    const { data } = await api.get<IncidentMetrics>('/incidents/metrics', {
      params: { timeRange },
    });
    return data;
  },

  // Generate postmortem
  generatePostmortem: async (incidentId: string) => {
    if (USE_MOCK_DATA) {
      await delay(2000);
      const mockPostmortem: Postmortem = {
        incident_id: incidentId,
        title: 'Postmortem: API Gateway 503 Errors',
        created_at: new Date().toISOString(),
        summary: 'API Gateway experienced high error rates following deployment v2.3.1',
        timeline: [
          { timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), event: 'Deployment v2.3.1 completed' },
          { timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), event: 'Error rate alert triggered' },
          { timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(), event: 'Incident created, team notified' },
          { timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(), event: 'Root cause identified: connection leak' },
          { timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), event: 'Rollback initiated' },
          { timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), event: 'Service restored' },
        ],
        root_cause: 'Connection leak in payment service client introduced in v2.3.1',
        impact: '12% error rate for 30 minutes, affecting checkout and payment endpoints',
        resolution: 'Rolled back to v2.3.0, applied hotfix',
        action_items: [
          {
            description: 'Add connection pool monitoring',
            assignee: 'backend-team',
            jira_ticket: 'TASK-123',
            status: 'pending',
          },
          {
            description: 'Improve pre-deployment testing',
            assignee: 'qa-team',
            status: 'pending',
          },
        ],
        lessons_learned: [
          'Need better connection pool monitoring',
          'Load testing should include sustained traffic patterns',
          'Rollback procedures worked well',
        ],
      };
      return mockPostmortem;
    }

    const { data } = await api.post<Postmortem>(`/incidents/${incidentId}/postmortem`);
    return data;
  },

  // Get postmortem
  getPostmortem: async (incidentId: string) => {
    if (USE_MOCK_DATA) {
      await delay(200);
      throw new Error('No postmortem available for this incident');
    }

    const { data } = await api.get<Postmortem>(`/incidents/${incidentId}/postmortem`);
    return data;
  },
};

// Quality API
export const qualityApi = {
  // Get overall quality metrics
  getOverall: async () => {
    if (USE_MOCK_DATA) {
      await delay(300);
      return mockOverallQuality;
    }

    const { data } = await api.get<OverallQuality>('/quality/overall');
    return data;
  },

  // Get service quality
  getServiceQuality: async (serviceName: string) => {
    if (USE_MOCK_DATA) {
      await delay(200);
      const service = mockServicesQuality.find((s) => s.service_name === serviceName);
      if (!service) {
        throw new Error('Service not found');
      }
      return service;
    }

    const { data } = await api.get<ServiceQuality>(`/quality/services/${serviceName}`);
    return data;
  },

  // Get all services quality
  getAllServicesQuality: async () => {
    if (USE_MOCK_DATA) {
      await delay(400);
      return mockServicesQuality;
    }

    const { data } = await api.get<ServiceQuality[]>('/quality/services');
    return data;
  },

  // Get alert quality metrics
  getAlertQuality: async () => {
    if (USE_MOCK_DATA) {
      await delay(350);
      return mockAlertQuality;
    }

    const { data } = await api.get<AlertQuality[]>('/quality/alerts');
    return data;
  },

  // Get log quality metrics
  getLogQuality: async () => {
    if (USE_MOCK_DATA) {
      await delay(350);
      return mockLogQuality;
    }

    const { data } = await api.get<LogQuality[]>('/quality/logs');
    return data;
  },

  // Trigger SonarQube scan
  triggerScan: async (projectKey: string) => {
    if (USE_MOCK_DATA) {
      await delay(1500);
      return { success: true, message: 'Scan triggered successfully' };
    }

    const { data } = await api.post(`/quality/sonarqube/scan`, { projectKey });
    return data;
  },
};

// Configuration API
export const configApi = {
  // Get configuration
  get: async () => {
    if (USE_MOCK_DATA) {
      await delay(200);
      return {
        jira: { url: 'https://jira.sephora.com', username: 'saikarthik.mannava@sephora.com', api_token: '', project_key: 'PDE' },
        slack: { webhook_url: '', channel: '', bot_token: '' },
        sonarqube: { url: '', token: '' },
        claude: { api_key: '', model: 'claude-sonnet-4-5@20250929' },
      };
    }

    const { data } = await api.get('/config');
    return data;
  },

  // Update configuration
  update: async (config: any) => {
    if (USE_MOCK_DATA) {
      await delay(500);
      return { success: true, message: 'Configuration updated' };
    }

    const { data } = await api.put('/config', config);
    return data;
  },

  // Test Jira connection
  testJira: async () => {
    if (USE_MOCK_DATA) {
      await delay(1000);
      return { success: true, message: 'Jira connection successful' };
    }

    const { data } = await api.post('/config/test/jira');
    return data;
  },

  // Test Slack connection
  testSlack: async () => {
    if (USE_MOCK_DATA) {
      await delay(800);
      return { success: true, message: 'Slack connection successful' };
    }

    const { data } = await api.post('/config/test/slack');
    return data;
  },

  // Test SonarQube connection
  testSonarQube: async () => {
    if (USE_MOCK_DATA) {
      await delay(1000);
      return { success: true, message: 'SonarQube connection successful' };
    }

    const { data } = await api.post('/config/test/sonarqube');
    return data;
  },
};

// Webhook API
export const webhookApi = {
  // Receive alert webhook
  receiveAlert: async (payload: any) => {
    const { data } = await api.post('/webhooks/alert', payload);
    return data;
  },
};

// Calendar API (.ics feed integration)
export interface CalendarEvent {
  uid: string;
  summary: string;
  start: string; // ISO datetime
  end: string; // ISO datetime
  location?: string;
  description?: string;
  organizer?: string;
  status?: string;
  isAllDay: boolean;
}

export const calendarApi = {
  // Fetch events from .ics calendar feed
  fetchEvents: async (icsUrl: string, daysAhead: number = 30): Promise<CalendarEvent[]> => {
    try {
      const { data } = await api.post('/calendar/fetch-ics-events', {
        icsUrl,
        daysAhead,
      });
      return data.events || [];
    } catch (error) {
      console.error('Failed to fetch calendar events:', error);
      return [];
    }
  },

  // Test .ics calendar feed connection
  testFeed: async (icsUrl: string) => {
    const { data } = await api.post('/calendar/test-ics', {
      icsUrl,
      daysAhead: 30,
    });
    return data;
  },

  // Save calendar configuration
  saveConfig: async (icsUrl: string, autoSync: boolean = true, syncIntervalMinutes: number = 30) => {
    const { data } = await api.post('/calendar/save-ics-config', {
      icsUrl,
      autoSync,
      syncIntervalMinutes,
    });
    return data;
  },
};

export default api;
