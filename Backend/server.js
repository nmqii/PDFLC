import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import aiRoutes from './routes/aiRoutes.js'
import { testSupabaseConnection } from './lib/supabase.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Backend PD FLC berjalan'
    })
})

app.use('/api/ai', aiRoutes)

app.listen(PORT, () => {
    console.log(`Backend berjalan di http://localhost:${PORT}`)
})
testSupabaseConnection()