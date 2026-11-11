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
    const { count, error } = await supabase
        .from('chatbot_questions')
        .select('id', { count: 'exact', head: true })

    if (error) {
        console.error('Tes Supabase gagal:', error.message)
        return
    }

    console.log('Tes Supabase berhasil.')
    console.log('Jumlah pertanyaan FAQ:', count)
}

const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseServiceRoleKey) {
    throw new Error(
        'SUPABASE_SERVICE_ROLE_KEY belum diatur di file .env'
    )
}

export const supabaseAdmin = createClient(
    supabaseUrl,
    supabaseServiceRoleKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false
        }
    }
)