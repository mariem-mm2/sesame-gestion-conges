import axiosClient from './axiosClient'

// RH endpoints
export const getPersonnel = () =>
  axiosClient.get('/rh/personnel').then((r) => r.data)

export const getEnseignants = () =>
  axiosClient.get('/rh/enseignants').then((r) => r.data)

export const getUtilisateurRH = (id) =>
  axiosClient.get(`/rh/utilisateurs/${id}`).then((r) => r.data)

export const modifierUtilisateurRH = (id, payload) =>
  axiosClient.put(`/rh/utilisateurs/${id}`, payload).then((r) => r.data)

export const toggleStatutRH = (id) =>
  axiosClient.post(`/rh/utilisateurs/${id}/toggle-statut`).then((r) => r.data)

// Admin endpoints
export const getTousUtilisateurs = () =>
  axiosClient.get('/admin/utilisateurs').then((r) => r.data)

export const getUtilisateurAdmin = (id) =>
  axiosClient.get(`/admin/utilisateurs/${id}`).then((r) => r.data)

export const creerUtilisateur = (payload) =>
  axiosClient.post('/admin/utilisateurs', payload).then((r) => r.data)

export const modifierUtilisateurAdmin = (id, payload) =>
  axiosClient.put(`/admin/utilisateurs/${id}`, payload).then((r) => r.data)

export const toggleStatutAdmin = (id) =>
  axiosClient.post(`/admin/utilisateurs/${id}/toggle-statut`).then((r) => r.data)

export const getAuditLogs = (page = 0, size = 50) =>
  axiosClient.get('/admin/audit-logs', { params: { page, size } }).then((r) => r.data)
