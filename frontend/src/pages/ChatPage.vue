<script lang="ts" setup>
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'
  import { useMessagesStore } from '@/stores/messages'

  const route = useRoute()
  const store = useMessagesStore()
  const auth = useAuthStore()

  const message = ref('')
  const receiverId = computed(() => Number((route.params as any).id))

  const chatMessages = computed(() =>
    store.getChatMessages(auth.user?.id || 0, receiverId.value),
  )

  async function loadChat () {
    await store.fetchMessages(receiverId.value)
    console.log(store.messages)
  }

  function send () {
    if (!message.value.trim()) return
    store.sendMessage(message.value, receiverId.value)
    message.value = ''
  }

  watch(receiverId, loadChat)

  onMounted(() => {
    store.listenMessages()
    loadChat()
  })

  watch(
    () => (route.params as any).id,
    () => {
      loadChat()
    },
    { immediate: false },
  )
</script>

<template>
  <div class="d-flex flex-column h-100 pa-0">
    <v-list class="flex-grow-1 overflow-y-auto">
      <v-list-item
        v-for="m in chatMessages"
        :key="m.id"
        :class="{ 'text-right': m.senderId === auth.user?.id }"
      >
        <v-list-item-title>
          <strong>{{ m.username }}:</strong> {{ m.content }}
        </v-list-item-title>
      </v-list-item>
    </v-list>

    <v-text-field
      v-model="message"
      label="Digite sua mensagem..."
      variant="outlined"
      @keyup.enter="send"
    />
  </div>
</template>

<style scoped>
.v-list {
  height: calc(100vh - 100px);
}
.text-right {
  justify-content: flex-end;
  text-align: right;
}
</style>
