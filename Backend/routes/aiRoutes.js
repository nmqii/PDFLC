import express from 'express'

const router = express.Router()

router.post('/chat', (req, res) => {
    const { message } = req.body

    if (!message) {
        return res.status(400).json({
            success: false,
            message: 'Pesan tidak boleh kosong'
        })
    }

    res.json({
        success: true,
        message: 'Pesan berhasil diterima oleh backend',
        user_message: message,
        ai_reply: `Halo! Saya PD FLC Assistant. Untuk sementara ini masih berupa jawaban dummy. Kamu mengirim pesan: "${message}"`
    })
})

export default router