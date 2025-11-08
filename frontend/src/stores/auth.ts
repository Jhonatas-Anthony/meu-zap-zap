import { defineStore } from 'pinia'
import axios from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<{ id: number, username: string } | null>(
    JSON.parse(localStorage.getItem('user') || 'null'),
  )
  const token = ref<string>(localStorage.getItem('token') || '')

  const isAuthenticated = computed(() => !!user.value)

  async function register (username: string, password: string) {
    await axios.post('/auth/register', { username, password })
  }

  async function login (username: string, password: string) {
    const res = await axios.post('/auth/login', { username, password })
    const decodedUser = JSON.parse(atob(res.data.token.split('.')[1]))
    user.value = { id: decodedUser.id, username: decodedUser.username }
    token.value = res.data.token
  }

  function logout () {
    user.value = null
    token.value = ''
  }

  watch(user, val => {
    if (val) {
      localStorage.setItem('user', JSON.stringify(val))
    } else {
      localStorage.removeItem('user')
    }
  }, { deep: true })

  watch(token, val => {
    if (val) {
      localStorage.setItem('token', val)
    } else {
      localStorage.removeItem('token')
    }
  })

  return { user, token, isAuthenticated, register, login, logout }
})
