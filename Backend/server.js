import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import aiRoutes from './routes/aiRoutes.js'
import { testSupabaseConnection } from './lib/supabase.js'
import rateLimit from 'express-rate-limit'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Terlalu banyak permintaan. Silakan coba lagi dalam 15 menit.'
    }
})

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Backend PDFLC berjalan'
    })
})

app.use('/api/ai', aiRoutes)

app.listen(PORT, () => {
    console.log(`Backend berjalan di http://localhost:${PORT}`)
})
testSupabaseConnection()