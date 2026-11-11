
import express from 'express'
import { supabase, supabaseAdmin } from '../lib/supabase.js'

const router = express.Router()

router.use(async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Silakan login terlebih dahulu.'
            })
        }

        const token = authHeader.slice(7)

        const { data: { user }, error } = await supabase.auth.getUser(token)

        if (error || !user) {
            return res.status(401).json({
                success: false,
                message: 'Sesi login tidak valid.'
            })
        }

        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle()

        if (profileError) {
            return res.status(500).json({
                success: false,
                message: 'Gagal memeriksa hak akses.'
            })
        }

        if (!profile || profile.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Akses hanya untuk Admin.'
            })
        }

        next()
    } catch (error) {
        console.error('Kesalahan autentikasi Admin:', error.message)

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        })
    }
})

router.get('/users', async (req, res) => {
    try {
        const { data: authData, error: authError } =
            await supabaseAdmin.auth.admin.listUsers({
                page: 1,
                perPage: 1000
            })

        if (authError) {
            throw authError
        }

        const { data: profiles, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('id, nama, nama_umkm, role, created_at')
            .order('created_at', { ascending: false })

        if (profileError) {
            throw profileError
        }

        const users = profiles.map(profile => {
            const authUser = authData.users.find(
                user => user.id === profile.id
            )

            return {
                ...profile,
                email: authUser?.email ?? null
            }
        })

        return res.json({
            success: true,
            total: users.length,
            users
        })
    } catch (error) {
        console.error('Gagal mengambil daftar pengguna:', error.message)

        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil daftar pengguna.'
        })
    }
})

export default router


router.patch('/users/:id/role', async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        const validId =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!validId.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID pengguna tidak valid.'
            });
        }

        if (!['user', 'cs'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Role hanya boleh User atau CS.'
            });
        }

        const { data: targetUser, error: targetError } = await supabaseAdmin
            .from('profiles')
            .select('id, role')
            .eq('id', id)
            .maybeSingle();

        if (targetError) {
            throw targetError;
        }

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'Pengguna tidak ditemukan.'
            });
        }

        if (!['user', 'cs'].includes(targetUser.role)) {
            return res.status(403).json({
                success: false,
                message: 'Role akun ini tidak dapat diubah.'
            });
        }

        if (targetUser.role === role) {
            return res.status(400).json({
                success: false,
                message: 'Pengguna sudah memiliki role tersebut.'
            });
        }

        const { data: updatedUser, error: updateError } = await supabaseAdmin
            .from('profiles')
            .update({ role })
            .eq('id', id)
            .eq('role', targetUser.role)
            .select('id, nama, nama_umkm, role, created_at')
            .maybeSingle();

        if (updateError) {
            throw updateError;
        }

        if (!updatedUser) {
            return res.status(409).json({
                success: false,
                message: 'Role pengguna berubah. Silakan muat ulang data.'
            });
        }

        return res.json({
            success: true,
            message: `Role pengguna berhasil diubah menjadi ${role.toUpperCase()}.`,
            user: updatedUser
        });
    } catch (error) {
        console.error('Gagal mengubah role pengguna:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Gagal mengubah role pengguna.'
        });
    }
});

