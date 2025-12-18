import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
  server: {
    proxy: {
      '/api':{
        target: 'http://127.0.0.1:5000', //any request from frontend will be redirected to http://127.0.0.1:5000/api/*
        //this avoids CORS issues
        changeOrgin: true,
        secure: false,
      }
    }
  }
})
