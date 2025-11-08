import { defineStore } from 'pinia'
import axios from '@/services/api'
import { socket } from '@/services/socket'
import { useAuthStore } from './auth'

export interface Message {
  id: number
  senderId: number
  receiverId?: number | null
  groupId?: number | null
  username: string
  content: string
  createdAt?: string
}

export const useMessagesStore = defineStore('messages', {
  state: () => ({
    messages: [] as Message[],
  }),

  getters: {
    getChatMessages: state => (authId: number, chatId: number) => {
      return state.messages.filter(
        m =>
          (m.senderId === authId && m.receiverId === chatId)
          || (m.senderId === chatId && m.receiverId === authId),
      )
    },
  },

  actions: {
    async fetchMessages (receiverId?: number, groupId?: number) {
      const auth = useAuthStore()
      const params: any = {}
      if (receiverId) {
        params.receiverId = receiverId
      }
      if (groupId) {
        params.groupId = groupId
      }

      const res = await axios.get('/messages', {
        headers: { Authorization: `Bearer ${auth.token}` },
        params,
      })

      console.log('res', res)
      this.messages = res.data
    },

    listenMessages () {
      socket.off('message')
      socket.on('message', (msg: Message) => {
        this.messages.push(msg)
      })
    },

    sendMessage (content: string, receiverId?: number, groupId?: number) {
      const auth = useAuthStore()
      if (!auth.user) {
        return
      }

      const payload = {
        senderId: auth.user.id,
        receiverId: receiverId || null,
        groupId: groupId || null,
        content,
        username: auth.user.username,
      }

      console.log('payload', payload)

      socket.emit('message', payload)

      // EVITAR A DUPLICAÇÃO LOCAL
      /* this.messages.push({
        id: Date.now(),
        ...payload,
      }) */
    },
  },
})
