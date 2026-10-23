import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY

console.log(
    'Supabase URL terbaca:',
    supabaseUrl ? new URL(supabaseUrl).origin : 'URL kosong'
)

if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        'SUPABASE_URL atau SUPABASE_KEY belum diatur di file .env'
    )
}

export const supabase = createClient(
    supabaseUrl,
    supabaseKey
)
export async function testSupabaseConnection() {
    const { data, error, count } = await supabase
        .from('chatbot_questions')
        .select('id, question', { count: 'exact' })
        .limit(5)

    if (error) {
        console.error('Tes Supabase gagal:', error)
        return
    }

    console.log('Tes Supabase berhasil.')
    console.log('Jumlah baris:', count)
    console.log('Data pertanyaan:', data)
}