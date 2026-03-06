import { api } from "./clients";

export const authApi = {
  loginTech: (techCode, name) =>
    api.post("/auth/login/tech", { techCode, name }),
};
