<script lang="ts" setup>
  import { ref } from 'vue'
  import UserDrawer from '@/components/UserDrawer.vue'
  import { useAuthStore } from '@/stores/auth'

  const drawer = ref(true)

  const auth = useAuthStore()
</script>

<template>
  <v-app-bar :elevation="2">
    <template #prepend>
      <v-app-bar-nav-icon @click="drawer = !drawer" />
    </template>

    <v-app-bar-title>Bem-vindo {{ auth.user?.username }}</v-app-bar-title>

    <template #append>
      <v-btn icon="mdi-logout" @click="auth.logout()" />
    </template>
  </v-app-bar>

  <UserDrawer v-if="drawer" />

  <v-main>
    <router-view />
  </v-main>

  <AppFooter />
</template>
