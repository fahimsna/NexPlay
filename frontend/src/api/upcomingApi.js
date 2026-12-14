import axios from "axios";

import { API_BASE_URL, API_TIMEOUT, applyInterceptors } from "./config";

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: API_TIMEOUT,
});

applyInterceptors(API);

export const getUpcoming = async () => {
  const response = await API.get("/upcoming");
  return response.data;
};

export const createUpcoming = async (data) => {
  const response = await API.post("/upcoming", data);
  return response.data;
};

export const updateUpcoming = async (id, data) => {
  const response = await API.put(`/upcoming/${id}`, data);
  return response.data;
};

export const deleteUpcoming = async (id) => {
  const response = await API.delete(`/upcoming/${id}`);
  return response.data;
};

export default API;
