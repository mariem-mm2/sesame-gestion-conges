import axiosClient from './axiosClient'

export const getSolde = (utilisateurId, annee) =>
  axiosClient.get(`/soldes/${utilisateurId}`, { params: { annee } }).then((response) => response.data)

export const getHistoriqueSoldes = (utilisateurId) =>
  axiosClient.get(`/soldes/${utilisateurId}/historique`).then((response) => response.data)

export const getEtatConges = (annee) =>
  axiosClient.get('/rh/etat-conges', { params: { annee } }).then((response) => response.data)
