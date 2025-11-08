<script lang="ts" setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'

  const username = ref('')
  const password = ref('')
  const auth = useAuthStore()
  const router = useRouter()

  async function loginUser () {
    try {
      await auth.login(username.value, password.value)
      router.push('/')
    } catch {
      alert('Falha no login')
    }
  }
</script>

<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="4">
        <v-card>
          <v-card-title>Login</v-card-title>
          <v-card-text>
            <v-text-field v-model="username" label="Usuário" />
            <v-text-field v-model="password" label="Senha" type="password" />
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" @click="loginUser">Entrar</v-btn>
            <v-spacer />
            <RouterLink to="/register">Registrar</RouterLink>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
