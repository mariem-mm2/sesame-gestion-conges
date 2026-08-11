import axiosClient from './axiosClient'

export const getDemandes = (params) =>
  axiosClient.get('/demandes', { params }).then((response) => response.data)

export const getDemande = (id) =>
  axiosClient.get(`/demandes/${id}`).then((response) => response.data)

export const getDemandesUtilisateur = (utilisateurId) =>
  axiosClient.get(`/demandes/utilisateur/${utilisateurId}`).then((response) => response.data)

export const createDemande = (payload) =>
  axiosClient.post('/demandes', payload).then((response) => response.data)

export const updateDemande = (id, payload) =>
  axiosClient.put(`/demandes/${id}`, payload).then((response) => response.data)

export const deleteDemande = (id) =>
  axiosClient.delete(`/demandes/${id}`)

export const annulerDemande = (id) =>
  axiosClient.post(`/demandes/${id}/annuler`).then((response) => response.data)

export const getToutesDemandes = (params) =>
  axiosClient.get('/rh/demandes', { params }).then((response) => response.data)

export const validerDemande = (id, commentaire) =>
  axiosClient.post(`/rh/demandes/${id}/valider`, { commentaire }).then((response) => response.data)

export const refuserDemande = (id, commentaire) =>
  axiosClient.post(`/rh/demandes/${id}/refuser`, { commentaire }).then((response) => response.data)
