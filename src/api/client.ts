import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
});

// Intercept responses to unwrap the backend's APIResponse envelope automatically
api.interceptors.response.use(
  (response) => {
    // If the response structure matches our APIResponse format (success + data)
    if (response.data && typeof response.data.success === 'boolean') {
      if (response.data.success) {
        // Unwrap the payload so frontend features get directly what they expect
        response.data = response.data.data;
      } else {
        // If success is false but HTTP status was 200/OK, force it to reject
        return Promise.reject(new Error(response.data.error || 'Unknown backend error'));
      }
    }
    return response;
  },
  (error) => {
    // If the backend returned a global exception error (4xx/5xx) formatted as APIResponse
    if (error.response?.data && typeof error.response.data.success === 'boolean') {
      return Promise.reject(new Error(error.response.data.error || error.message));
    }
    return Promise.reject(error);
  }
);

export default api;
