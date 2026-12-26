'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Flame, Home, PenLine, Search, Tag } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Kepala, Kaki } from '@/components/Kepala'

export const kartu = 'rounded-2xl border border-slate-200 bg-white shadow-sm'
export const tgl = x => new Date(x).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })

// semua tulisan yang sudah disetujui; null = memuat, false = gagal
export function useTulisan() {
  const [data, setData] = useState(null)
  useEffect(() => {
    supabase.from('tulisan').select('*').eq('status', 'disetujui').order('dibuat', { ascending: false }).limit(200)
      .then(({ data, error }) => setData(error ? false : data))
  }, [])
  return data
}

export function Gambar({ t, className }) {
  return t.gambar ? <img src={t.gambar} alt="" className={`object-cover ${className}`} /> : <div className={`flex items-center justify-center bg-gradient-to-br from-blue-100 to-amber-100 ${className}`}><img src="/logo-pmii.png" alt="" className="h-1/2 max-h-20 opacity-60" /></div>
}

export default function Tata({ remah, label, judul, isi, atas, semua, cari, setCari, kategori, pilihKategori, children }) {
  const list = semua || []
  const jumlah = list.reduce((o, t) => { const k = t.kategori || t.jenis; o[k] = (o[k] || 0) + 1; return o }, {})
  return (
    <main className="min-h-screen bg-[#f7f8fd] text-slate-800">
      <Kepala />
      <div className="mx-auto max-w-7xl px-4 py-5">
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600"><Home className="h-4 w-4" /><Link href="/">Beranda</Link>/<span className="text-blue-700">{remah}</span></p>
        {atas}
        {judul && (
          <div className="py-8 text-center">
            <span className="rounded-full bg-blue-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-blue-800">{label}</span>
            <h1 className="mt-4 text-3xl font-extrabold text-blue-700 md:text-5xl">{judul}</h1>
            <div className="mt-3 flex justify-center gap-1"><span className="h-1.5 w-12 rounded bg-[#0b3a82]" /><span className="h-1.5 w-6 rounded bg-amber-400" /></div>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">{isi}</p>
          </div>
        )}
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-5">{children}</div>
          <aside className="space-y-5">
            {setCari && (
              <div className={`${kartu} p-5`}>
                <h2 className="mb-3 flex items-center gap-2 font-bold text-blue-700"><Search className="h-4 w-4" />Cari Publikasi</h2>
                <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Ketik judul atau topik..." aria-label="Cari publikasi" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900" />
              </div>
            )}
            {Object.keys(jumlah).length > 0 && pilihKategori && (
              <div className={`${kartu} p-5`}>
                <h2 className="mb-3 flex items-center gap-2 font-bold text-blue-700"><Tag className="h-4 w-4" />Kanal Kategori</h2>
                {[['', 'Semua', list.length], ...Object.entries(jumlah).map(([k, n]) => [k, k, n])].map(([k, t, n]) => (
                  <button key={k} onClick={() => pilihKategori(k)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold capitalize ${kategori === k ? 'bg-blue-100 text-blue-800' : 'text-slate-700 hover:bg-slate-100'}`}>{t}<span className="rounded-full bg-blue-700 px-2 text-xs text-white">{n}</span></button>
                ))}
              </div>
            )}
            {list.length > 0 && (
              <div className={`${kartu} p-5`}>
                <h2 className="mb-3 flex items-center gap-2 font-bold text-blue-700"><Flame className="h-4 w-4" />Publikasi Terbaru</h2>
                {list.slice(0, 4).map(t => (
                  <Link key={t.id} href={`/baca/${t.id}`} className="flex gap-3 py-2">
                    <Gambar t={t} className="h-16 w-16 shrink-0 rounded-xl" />
                    <span className="min-w-0"><span className="text-xs text-slate-600">{tgl(t.dibuat)}</span><span className="line-clamp-2 text-sm font-bold text-slate-900">{t.judul}</span></span>
                  </Link>
                ))}
              </div>
            )}
            <div className="rounded-2xl bg-blue-700 p-6 text-white">
              <p className="flex items-center gap-2 text-xs font-bold uppercase"><PenLine className="h-4 w-4" />Sistem Kaderisasi</p>
              <p className="mt-2 text-lg font-bold">Ingin mengirimkan opini atau warta komisariat?</p>
              <p className="mt-2 text-sm text-blue-100">Masuk ke akun kader, tulis, lalu tunggu persetujuan redaksi.</p>
              <Link href="/login" className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900">Kirim Tulisan<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </aside>
        </div>
      </div>
      <Kaki />
    </main>
  )
}

export function Kartu({ t }) {
  return (
    <Link href={`/baca/${t.id}`} className={`${kartu} group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-lg`}>
      <div className="relative"><Gambar t={t} className="h-48 w-full" /><span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold capitalize text-blue-700">{t.kategori || t.jenis}</span></div>
      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-2 text-xs text-slate-600"><Calendar className="h-3.5 w-3.5" />{tgl(t.dibuat)}</p>
        <h3 className="mt-2 line-clamp-3 font-bold text-slate-900 group-hover:text-blue-700">{t.judul}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">{t.isi}</p>
        <span className="mt-4 flex items-center justify-between rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">Baca Selengkapnya<ArrowRight className="h-4 w-4" /></span>
      </div>
    </Link>
  )
}
