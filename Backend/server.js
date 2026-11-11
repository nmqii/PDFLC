import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import aiRoutes from './routes/aiRoutes.js'
import { testSupabaseConnection } from './lib/supabase.js'
import rateLimit from 'express-rate-limit'
import adminUserRoutes from './routes/adminUserRoutes.js'

const app = express()
app.disable('x-powered-by')
const PORT = process.env.PORT || 5000

app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
    })
);

app.use(express.json({ limit: '10kb' }))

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

app.use('/api/ai', aiLimiter, aiRoutes)
app.use('/api/admin', adminUserRoutes)

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint tidak ditemukan.'
    })
})

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            message: 'Format JSON tidak valid.'
        })
    }

    console.error('Terjadi kesalahan pada backend:', err.message)

    return res.status(err.status || 500).json({
        success: false,
        message: err.status && err.status < 500
            ? 'Permintaan tidak valid.'
            : 'Terjadi kesalahan pada server.'
    })
})

app.listen(PORT, () => {
    console.log(`Backend berjalan di http://localhost:${PORT}`)
})
testSupabaseConnection()