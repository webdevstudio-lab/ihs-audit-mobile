import { api } from "./clients";

export const sitesApi = {
  list: (params) => api.get("/sites", { params }),
  getOne: (id) => api.get(`/sites/${id}`),
  findByCode: (code) => api.get("/sites", { params: { code } }),
};
