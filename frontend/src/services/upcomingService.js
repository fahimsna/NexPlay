import axios from "axios";

import { API_BASE_URL } from "../api/config";

const API = `${API_BASE_URL}/upcoming`;

const getToken = () => {
  return localStorage.getItem("token");
};

export const getUpcomingContents = async () => {
  const res = await axios.get(API, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return res.data;
};

export const createUpcomingContent = async (data) => {
  const res = await axios.post(API, data, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return res.data;
};

export const deleteUpcomingContent = async (id) => {
  const res = await axios.delete(`${API}/${id}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return res.data;
};
