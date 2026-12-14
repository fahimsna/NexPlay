import axios from "axios";

import { API_BASE_URL, API_TIMEOUT, applyInterceptors } from "../api/config";

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

applyInterceptors(API);

export default API;
