import axiosClient from './axiosClient'

export const getProfil = () =>
  axiosClient.get('/profil').then((r) => r.data)

export const updateProfil = (payload) =>
  axiosClient.put('/profil', payload).then((r) => r.data)
