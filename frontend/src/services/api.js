import axios from 'axios';

// Base URL of the backend. Can be changed with VITE_API_URL in frontend/.env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// One function per API endpoint.
// params example: { search: 'vpn', status: 'Open', priority: '', category: '', sort: 'newest' }
export const getIncidents = (params) => api.get('/incidents', { params });
export const getIncidentStats = () => api.get('/incidents/stats');
export const getIncidentById = (id) => api.get(`/incidents/${id}`);
export const createIncident = (data) => api.post('/incidents', data);
export const updateIncident = (id, data) => api.put(`/incidents/${id}`, data);
export const addIncidentNote = (id, text) => api.post(`/incidents/${id}/notes`, { text });
export const deleteIncident = (id) => api.delete(`/incidents/${id}`);

// Turns an Axios error into a readable message for the user
export const getErrorMessage = (error) => {
  if (error.response) {
    const { message, errors } = error.response.data || {};
    if (errors && errors.length > 0) return errors.join('. ');
    return message || `Request failed with status ${error.response.status}`;
  }
  if (error.request) {
    return 'Cannot reach the server. Make sure the backend is running.';
  }
  return error.message;
};
