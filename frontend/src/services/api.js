import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function fetchHealth() {
  const response = await apiClient.get("/health");
  return response.data;
}

export async function fetchEdaSummary() {
  const response = await apiClient.get("/eda-summary");
  return response.data;
}

export async function submitPrediction(payload) {
  const response = await apiClient.post("/predict", payload);
  return response.data;
}

export { API_BASE_URL };
