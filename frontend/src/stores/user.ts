import { defineStore } from 'pinia'
import axios from '@/services/api'

export const useUsersStore = defineStore('users', () => {
  const users = ref<{ id: number, username: string }[]>([])
  const selectedUser = ref<{ id: number, username: string } | null>(null)

  async function fetchUsers (token: string) {
    const res = await axios.get('/users', {
      headers: { Authorization: `Bearer ${token}` },
    })
    users.value = res.data
  }

  function selectUser (user: { id: number, username: string }) {
    selectedUser.value = user
  }

  return { users, selectedUser, fetchUsers, selectUser }
})
