<script lang="ts" setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'

  const username = ref('')
  const password = ref('')
  const auth = useAuthStore()
  const router = useRouter()

  async function registerUser () {
    try {
      await auth.register(username.value, password.value)
      alert('Usuário criado!')
      router.push('/login')
    } catch {
      alert('Erro ao registrar')
    }
  }
</script>

<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="4">
        <v-card>
          <v-card-title>Registrar</v-card-title>
          <v-card-text>
            <v-text-field v-model="username" label="Usuário" />
            <v-text-field v-model="password" label="Senha" type="password" />
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" @click="registerUser">Registrar</v-btn>
            <v-spacer />
            <RouterLink to="/login">Voltar</RouterLink>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
