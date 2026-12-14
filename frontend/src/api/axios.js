import axios from "axios";

import { API_BASE_URL, API_TIMEOUT, applyInterceptors } from "./config";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

applyInterceptors(api);

export default api;
