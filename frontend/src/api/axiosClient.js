import axios from 'axios'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Default error shape — 401 handling is done in AuthContext
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.response
        ? `Erreur serveur (${error.response.status})`
        : 'Impossible de contacter le serveur.')
    error.message = message
    return Promise.reject(error)
  }
)

export default axiosClient
