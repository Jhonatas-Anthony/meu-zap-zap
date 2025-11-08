<script setup lang="ts">
  import { onMounted } from 'vue'
  import router from '@/router'
  import { useAuthStore } from '@/stores/auth'
  import { useUsersStore } from '@/stores/user'

  const auth = useAuthStore()
  const usersStore = useUsersStore()
  const { users, selectedUser } = storeToRefs(usersStore)

  function handleSelect (user: { id: number, username: string }) {
    usersStore.selectUser(user)

    router.push('/chat/' + user.id)
  }

  onMounted(() => {
    if (auth.token) {
      usersStore.fetchUsers(auth.token)
    }
  })
</script>

<template>
  <v-navigation-drawer app permanent>
    <v-list>
      <v-list-subheader>Usuários</v-list-subheader>

      <v-list-item
        v-for="u in users"
        :key="u.id"
        :active="selectedUser?.id === u.id"
        :title="u.username"
        :value="u.id"
        @click="handleSelect(u)"
      >
        <template #prepend>
          <v-avatar color="primary" size="32">
            <span class="text-white text-body-2">
              {{ u.username?.[0]?.toUpperCase() ?? '' }}
            </span>
          </v-avatar>
        </template>
      </v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>
