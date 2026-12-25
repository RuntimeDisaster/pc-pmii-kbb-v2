'use client'
import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { STATUS_SK } from '@/lib/berkas-sk'
import { Kepala, Kaki } from '@/components/Kepala'

export default function Page() {
  const [hasil, setHasil] = useState(null)
  const [sibuk, setSibuk] = useState(false)

  async function cek(e) {
    e.preventDefault()
    setSibuk(true)
    const { data, error } = await supabase.rpc('cek_sk', { p_kode: new FormData(e.target).get('kode') })
    setHasil(error ? { gagal: true } : data[0] || { nihil: true })
    setSibuk(false)
  }

  return (
    <main className="terang min-h-screen">
      <Kepala />
      <div className="mx-auto max-w-lg space-y-5 px-4 py-10">
        <h1 className="text-2xl font-bold">Cek Status Pengajuan SK</h1>
        <form onSubmit={cek} className="space-y-3">
          <input name="kode" required aria-label="Kode pengajuan" placeholder="SK-XXXXXXXXXX" className="w-full rounded-xl px-3 py-3 font-mono" />
          <button disabled={sibuk} className="w-full rounded-full bg-[#1e3a8a] py-3 font-semibold text-[#fff]">{sibuk ? 'Memeriksa...' : 'Cek status'}</button>
        </form>
        {hasil?.gagal && <p role="alert" className="text-red-700">Gagal memeriksa. Coba lagi.</p>}
        {hasil?.nihil && <p role="status">Kode tidak ditemukan. Periksa kembali penulisannya.</p>}
        {hasil?.status && (
          <div role="status" className="space-y-2 rounded-3xl border border-slate-200 bg-[#fff] p-6">
            <p className="text-sm">{hasil.komisariat}</p>
            <p className="text-xl font-bold">{STATUS_SK[hasil.status]}</p>
            <p className="text-sm">Diajukan {new Date(hasil.dibuat).toLocaleDateString('id-ID')} · diperbarui {new Date(hasil.diubah).toLocaleDateString('id-ID')}</p>
            <p className="whitespace-pre-line rounded-xl bg-slate-100 p-3 text-sm">{hasil.catatan || 'Belum ada catatan admin.'}</p>
          </div>
        )}
        <Link href="/sk" className="block text-center text-sm underline">Kembali ke formulir pengajuan</Link>
      </div>
      <Kaki />
    </main>
  )
}
