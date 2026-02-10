import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});

// Interceptor para injetar o token JWT automaticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  // Não enviar token na rota de login/refresh para evitar conflitos
  if (token && !config.url?.includes('/token/')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para tratar erro 401 (Token expirado/inválido)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Não redirecionar se o erro for na rota de login (/token/)
    if (
      error.response && 
      error.response.status === 401 && 
      !error.config.url?.includes('/token/')
    ) {
      localStorage.removeItem('token');
      window.location.href = '/login'; // Redireciona para login
    }
    return Promise.reject(error);
  }
);

export default api;