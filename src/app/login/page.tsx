'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [daftar, setDaftar] = useState(false)
  useEffect(() => { setDaftar(location.search.includes('daftar')) }, [])

  const [lihat, setLihat] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { data, error } = daftar
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + '/dashboard' } })
      : await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) return setError(error.message)
    if (!data.session) return setError('Cek email Anda untuk konfirmasi.')
    router.push('/dashboard')
  }

  const google = async () => {
    setError('')
    // cek dulu apakah login Google sudah diaktifkan, agar tidak muncul halaman error mentah
    const aktif = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! } })
      .then(r => r.json()).then(j => j.external?.google).catch(() => undefined)
    if (aktif === false) return setError('Login Google belum diaktifkan oleh admin.')
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/dashboard', queryParams: { prompt: 'select_account' } } })
    if (error) setError(error.message)
  }

  const isian = 'w-full rounded-xl border border-slate-300 bg-[#fff] py-3 pl-10 pr-3 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none focus:ring-2 focus:ring-blue-200'
  return (
    <main className="grid min-h-screen bg-[#f4f6fb] text-slate-800 lg:grid-cols-2">
      <section className="relative hidden flex-col justify-center overflow-hidden bg-gradient-to-br from-[#0f1f4d] to-[#1e40af] p-16 text-[#fff] lg:flex">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#f59e0b]/30 blur-3xl" />
        <img src="/logo-pmii.png" alt="" className="h-24 w-fit" />
        <h2 className="mt-6 font-serif text-4xl font-bold">Dzikir, Pikir,<br /><span className="text-[#f59e0b]">Amal Saleh</span></h2>
        <p className="mt-4 max-w-sm text-blue-100">Satu akun untuk sertifikat, dan karya kader PMII Kabupaten Bandung Barat.</p>
      </section>
      <section className="flex items-center justify-center p-5">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-[#fff] p-7 shadow-xl shadow-blue-900/10">
          <img src="/logo-pmii.png" alt="Logo PMII" className="mx-auto h-16" />
          <h1 className="mt-3 text-center font-serif text-2xl font-bold text-[#0f1f4d]">{daftar ? 'Buat Akun' : 'Selamat Datang'}</h1>
          <div className="my-5 grid grid-cols-2 rounded-full bg-slate-100 p-1 text-sm font-semibold">
            {[false, true].map(d => <button key={String(d)} type="button" onClick={() => { setDaftar(d); setError('') }} className={`rounded-full py-2 ${daftar === d ? 'bg-[#1e3a8a] text-[#fff]' : 'text-slate-500'}`}>{d ? 'Daftar' : 'Masuk'}</button>)}
          </div>
          <button type="button" onClick={google} className="flex w-full items-center justify-center gap-3 rounded-full border border-[#747775] bg-[#fff] py-3 text-sm font-medium text-[#1f1f1f] hover:bg-[#f2f2f2]">
            {/* logo resmi dimuat dari server Google */}
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="h-5 w-5" />
            Lanjutkan dengan Google
          </button>
          <p className="my-4 flex items-center gap-3 text-xs text-slate-400 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">atau dengan email</p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="relative block"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" /><input type="email" required aria-label="Email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className={isian} /></label>
            <label className="relative block"><Lock className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" /><input type={lihat ? 'text' : 'password'} required minLength={daftar ? 8 : undefined} aria-label="Kata sandi" placeholder="Kata sandi" value={password} onChange={e => setPassword(e.target.value)} className={isian} />
              <button type="button" aria-label="Tampilkan kata sandi" onClick={() => setLihat(!lihat)} className="absolute right-3 top-3.5 text-slate-400">{lihat ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></label>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button disabled={loading} className="w-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] py-3 text-sm font-bold text-[#0f172a] disabled:opacity-60">{loading ? 'Memproses...' : daftar ? 'Buat akun' : 'Masuk'}</button>
          </form>
          <Link href="/" className="mt-5 flex items-center justify-center gap-2 text-sm text-slate-500"><ArrowLeft className="h-4 w-4" />Kembali ke Beranda</Link>
        </div>
      </section>
    </main>
  )
}
