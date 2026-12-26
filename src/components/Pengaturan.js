'use client'
import { KeyRound, Mail, Phone, ShieldCheck, User } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { kabari } from '@/lib/umpan'
import { input, utama } from '@/components/Modal'

const kartu = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#141d36]'
const redup = 'text-sm text-slate-600 dark:text-slate-300'

function Isian({ ikon: I, label, ...p }) {
  return <label className="block text-sm font-semibold">{label}<span className="relative mt-1 block"><I className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" /><input {...p} className={`${input} py-3 pl-10`} /></span></label>
}

export default function Pengaturan({ saya, muat, unit }) {
  async function profil(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const { error } = await supabase.rpc('ubah_profil', { p_nama: f.nama, p_hp: f.hp })
    if (error) kabari(error.message)
    muat()
  }

  async function sandi(e) {
    e.preventDefault()
    const form = e.target
    const f = Object.fromEntries(new FormData(form))
    if (f.baru !== f.ulang) return kabari('Kata sandi tidak sama')
    const { error } = await supabase.auth.updateUser({ password: f.baru })
    kabari(error ? error.message : 'Kata sandi diganti', error ? 'gagal' : 'sukses')
    if (!error) form.reset()
  }

  return (
    <div className="space-y-6">
      <div className={`${kartu} flex flex-wrap items-center gap-4`}>
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-700 text-3xl font-bold text-white">{(saya.nama || saya.email)[0].toUpperCase()}</span>
        <div className="min-w-0 flex-1"><p className="text-xl font-bold">{saya.nama || 'Belum diisi'}</p><p className={`${redup} break-all`}>{saya.email}</p></div>
        <p className="flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-bold uppercase text-amber-900"><ShieldCheck className="h-4 w-4" />{saya.peran}{unit !== '-' && ` · ${unit}`}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={profil} className={`${kartu} space-y-4`}>
          <div><h2 className="font-bold">Data diri</h2><p className={redup}>Dipakai pada sertifikat dan data keanggotaan.</p></div>
          <Isian ikon={User} label="Nama lengkap" name="nama" required defaultValue={saya.nama || ''} />
          <Isian ikon={Phone} label="Nomor HP" name="hp" type="tel" defaultValue={saya.no_hp || ''} />
          <Isian ikon={Mail} label="Email (tidak bisa diubah)" value={saya.email || ''} readOnly />
          <button className={utama}>Simpan profil</button>
        </form>
        <form onSubmit={sandi} className={`${kartu} space-y-4 self-start`}>
          <div><h2 className="font-bold">Keamanan</h2><p className={redup}>Gunakan minimal 8 karakter.</p></div>
          <Isian ikon={KeyRound} label="Kata sandi baru" name="baru" type="password" minLength={8} required />
          <Isian ikon={KeyRound} label="Ulangi kata sandi" name="ulang" type="password" minLength={8} required />
          <button className={utama}>Ganti kata sandi</button>
        </form>
      </div>
    </div>
  )
}
