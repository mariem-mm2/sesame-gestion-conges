import axiosClient from './axiosClient'

export const login = (identifiant) =>
  axiosClient.post('/auth/login', { identifiant }).then((response) => response.data)
