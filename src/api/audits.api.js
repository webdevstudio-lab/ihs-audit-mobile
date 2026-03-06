import { api } from "./clients";

export const auditsApi = {
  list: (params) => api.get("/audits", { params }),
  getOne: (id) => api.get(`/audits/${id}`),
  myAudits: () => api.get("/audits/mine"),
  start: (siteCode) => api.post("/audits/start", { siteCode }),
  validate: (id) => api.post(`/audits/${id}/validate`),
  reject: (id, corrections) =>
    api.post(`/audits/${id}/reject`, { corrections }),
  remove: (id) => api.delete(`/audits/${id}`),
  submit: (id, notes) =>
    api.post(`/audits/${id}/submit`, { technicianNotes: notes }),
  reopen: (id, reason) => api.post(`/audits/${id}/reopen`, { reason }),
  score: (id) => api.post(`/audits/${id}/score`),
  updateComments: (id, body) => api.patch(`/audits/${id}/comments`, body),

  // ── Équipements — route : /equipment/:auditId/:type ──
  saveEquipment: (auditId, type, data) =>
    api.post(`/equipment/${auditId}/${type}`, data),
  getEquipment: (auditId, type) => api.get(`/equipment/${auditId}/${type}`),
  saveClientLoad: (auditId, data) =>
    api.post(`/equipment/${auditId}/client-load`, data),
  getClientLoads: (auditId) => api.get(`/equipment/${auditId}/client-loads`),
};
