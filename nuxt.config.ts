import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/image'],
  image: {
    domains: ['rickandmortyapi.com'],
    provider: process.env.NODE_ENV === 'development' ? 'none' : undefined,
  },
  components: [{ path: '~/components', pathPrefix: false }],
  css: ['~/assets/styles/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
})
