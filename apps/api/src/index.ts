import { createApp } from './app.js'
import { env } from './config/env.js'

createApp().listen(env.PORT, '0.0.0.0', () => {
  console.log(`StockFlow API escuchando en el puerto ${env.PORT}`)
})
