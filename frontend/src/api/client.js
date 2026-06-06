import { mockApi } from './mockApi';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_URL = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('crm_token');
}

async function request(path, options = {}, responseType = 'json') {
  const headers = { ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || `Ошибка ${response.status}`);
  }
  if (response.status === 204) return null;
  if (responseType === 'blob') return response.blob();
  return response.json();
}

export const api = {
  login: (email, password) =>
    USE_MOCK ? mockApi.login(email, password) : request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  getDashboard: () => (USE_MOCK ? mockApi.getDashboard() : request('/reports/dashboard')),

  getApplicants: (params) =>
    USE_MOCK ? mockApi.getApplicants(params) : request(`/applicants?${new URLSearchParams(params)}`),

  getApplicant: (id) => (USE_MOCK ? mockApi.getApplicant(id) : request(`/applicants/${id}`)),

  getApplicantSummary: (id) =>
    USE_MOCK ? mockApi.getApplicantSummary(id) : request(`/applicants/${id}/summary`),

  getApplications: (params) =>
    USE_MOCK ? mockApi.getApplications(params) : request(`/applications?${new URLSearchParams(params)}`),

  getDocuments: (params) =>
    USE_MOCK ? mockApi.getDocuments(params) : request(`/documents?${new URLSearchParams(params)}`),

  getPayments: (params) =>
    USE_MOCK ? mockApi.getPayments(params) : request(`/payments?${new URLSearchParams(params)}`),

  getPrograms: () => (USE_MOCK ? mockApi.getPrograms() : request('/programs')),

  getHistory: (applicationId) =>
    USE_MOCK ? mockApi.getHistory(applicationId) : request(`/applications/${applicationId}/history`),

  updateDocumentStatus: (id, data) =>
    USE_MOCK
      ? mockApi.updateDocumentStatus(id, data.status, data.comment)
      : request(`/documents/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),

  updateApplicationStatus: (id, data) =>
    USE_MOCK
      ? mockApi.updateApplicationStatus(id, data.status, data.comment)
      : request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),

  createApplicant: (data) =>
    USE_MOCK
      ? mockApi.createApplicant(data)
      : request('/applicants', { method: 'POST', body: JSON.stringify(data) }),

  updateApplicant: (id, data) =>
    USE_MOCK
      ? mockApi.updateApplicant(id, data)
      : request(`/applicants/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  updateFieldVerification: (applicantId, data) =>
    USE_MOCK
      ? mockApi.updateFieldVerification(applicantId, data)
      : request(`/applicants/${applicantId}/field-verification`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),

  createApplication: (data) =>
    USE_MOCK
      ? mockApi.createApplication(data)
      : request('/applications', { method: 'POST', body: JSON.stringify(data) }),

  checkApplicationRequiredDocuments: (applicantId, programId) =>
    USE_MOCK
      ? mockApi.checkApplicationRequiredDocuments(applicantId, programId)
      : request(`/applicants/${applicantId}/programs/${programId}/required-documents`),

  getDocumentTypes: () =>
    USE_MOCK ? mockApi.getDocumentTypes() : request('/document-types'),

  getRoles: () => (USE_MOCK ? mockApi.getRoles() : request('/roles')),

  uploadDocument: (formData) =>
    USE_MOCK
      ? mockApi.uploadDocument(formData)
      : request('/documents/upload', { method: 'POST', body: formData }),

  getApplicationPdf: (applicationId) =>
    USE_MOCK
      ? mockApi.getApplicationPdf(applicationId)
      : request(`/applications/${applicationId}/pdf`, {}, 'blob'),

  getDocumentFile: (documentId) =>
    USE_MOCK
      ? mockApi.getDocumentFile(documentId)
      : request(`/documents/${documentId}/file`, {}, 'blob'),

  confirmPayment: (formData) =>
    USE_MOCK
      ? mockApi.confirmPayment(formData)
      : request('/payments/confirm', { method: 'POST', body: formData }),

  getReportsApplications: (params) =>
    USE_MOCK
      ? mockApi.getReportsApplications(params)
      : request(`/reports/applications?${new URLSearchParams(params)}`),

  getReportsPayments: (params) =>
    USE_MOCK
      ? mockApi.getReportsPayments(params)
      : request(`/reports/payments?${new URLSearchParams(params)}`),

  getNotifications: (params = {}) =>
    USE_MOCK
      ? mockApi.getNotifications(params)
      : request(`/notifications?${new URLSearchParams(params)}`),

  getUsers: () => (USE_MOCK ? mockApi.getUsers() : request('/users')),

  createUser: (data) =>
    USE_MOCK
      ? mockApi.createUser(data)
      : request('/users', { method: 'POST', body: JSON.stringify(data) }),

  updateUser: (id, data) =>
    USE_MOCK
      ? mockApi.updateUser(id, data)
      : request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  updateUserPassword: (id, password) =>
    USE_MOCK
      ? mockApi.updateUserPassword(id, password)
      : request(`/users/${id}/password`, {
          method: 'PATCH',
          body: JSON.stringify({ password }),
        }),
};
