import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import aiRoutes from './routes/aiRoutes.js'

dotenv.config()

const app = express()
const PORT = 5000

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