import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()


router.get('/questions', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('chatbot_questions')
            .select('id, question, category')
            .eq('is_active', true)
            .order('category', { ascending: true })

        if (error) {
            console.error('Gagal mengambil daftar pertanyaan dari Supabase.')

            return res.status(500).json({
                success: false,
                message: 'Gagal mengambil daftar pertanyaan.'
            })
        }

        return res.json({
            success: true,
            total: data.length,
            questions: data
        })
    } catch (error) {
        console.error('Kesalahan endpoint pertanyaan:', error.message)

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        })
    }
})


router.post('/chat', async (req, res) => {
    try {

        const { question_id } = req.body ?? {}

        if (!question_id) {
            return res.status(400).json({
                success: false,
                message: 'Silakan pilih pertanyaan terlebih dahulu.'
            })
        }

        if (
            typeof question_id !== 'string' ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(question_id)
        ) {
            return res.status(400).json({
                success: false,
                message: 'ID pertanyaan tidak valid.'
            })
        }


        const { data, error } = await supabase
            .from('chatbot_questions')
            .select('id, question, answer, category')
            .eq('id', question_id)
            .eq('is_active', true)
            .maybeSingle()

        if (error) {
            console.error('Gagal mengambil jawaban dari Supabase.')

            return res.status(500).json({
                success: false,
                message: 'Terjadi kesalahan saat mengambil jawaban.'
            })
        }

        if (!data) {
            console.log('Pertanyaan tidak ditemukan untuk ID:', question_id)

            return res.status(404).json({
                success: false,
                message: 'Pertanyaan tidak ditemukan atau tidak tersedia.'
            })
        }

        return res.json({
            success: true,
            question: data.question,
            answer: data.answer,
            category: data.category
        })
    } catch (error) {
        console.error('Kesalahan endpoint chatbot:', error.message)

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        })
    }
})

export default router