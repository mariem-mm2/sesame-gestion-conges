import axiosClient from './axiosClient'

export const getNotifications = (utilisateurId) =>
  axiosClient.get(`/notifications/${utilisateurId}`).then((response) => response.data)

export const getNonLues = (utilisateurId) =>
  axiosClient.get(`/notifications/${utilisateurId}/non-lues`).then((response) => response.data)

export const marquerToutesLues = (utilisateurId) =>
  axiosClient.post(`/notifications/${utilisateurId}/marquer-lues`)
