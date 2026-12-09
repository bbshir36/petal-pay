import { createServer } from 'vite'
import { api } from './auth.js'
const server = await createServer({
  plugins: [
    {
      name: 'local-auth',
      configureServer(s) {
        s.middlewares.use(api)
      },
    },
  ],
  server: { host: 'localhost', port: 5173, strictPort: true },
})
await server.listen()
server.printUrls()
