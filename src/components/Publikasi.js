'use client'
import { useState } from 'react'
import { useTulisan, Kartu, kartu } from '@/components/Tata'
import Tata from '@/components/Tata'
import { Kerangka, Kosong } from '@/components/Keadaan'

export default function Publikasi({ jenis, atas, remah, label, judul, isi }) {
  const data = useTulisan()
  const [cari, setCari] = useState('')
  const [kategori, setKategori] = useState('')
  const [tab, setTab] = useState('')
  const [hal, setHal] = useState(1)
  const semua = data && data.filter(t => !jenis || jenis.includes(t.jenis))
  const q = cari.toLowerCase()
  const hasil = (semua || []).filter(t => (!tab || t.jenis === tab) && (!kategori || (t.kategori || t.jenis) === kategori) && (t.judul + t.isi).toLowerCase().includes(q))
  const total = Math.max(1, Math.ceil(hasil.length / 9))
  const kini = Math.min(hal, total)
  const tabs = [['', 'Semua Publikasi'], ['berita', 'Berita'], ['event', 'Event'], ['opini', 'Opini']].filter(([k]) => !k || !jenis || (jenis.length > 1 && jenis.includes(k)))

  return (
    <Tata {...{ atas, remah, label, judul, isi, semua, cari, kategori }} setCari={v => { setCari(v); setHal(1) }} pilihKategori={k => { setKategori(k); setHal(1) }}>
      <div className={`${kartu} flex flex-wrap items-center gap-2 p-2`}>
        {tabs.map(([k, t]) => <button key={k} onClick={() => { setTab(k); setHal(1) }} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === k ? 'bg-[#0b3a82] text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{t}</button>)}
        <span className="ml-auto px-3 text-sm text-slate-600">Menampilkan: <b className="text-blue-700">{hasil.length} publikasi</b></span>
      </div>
      {data === null && <Kerangka tinggi="h-48" />}
      {data === false && <p role="alert" className="text-center font-semibold text-red-800">Publikasi gagal dimuat. Muat ulang halaman.</p>}
      {data && hasil.length === 0 && <div className={`${kartu} text-slate-700`}><Kosong teks="Belum ada publikasi" bantuan="Tulisan yang sudah disetujui akan tampil di sini." /></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{hasil.slice((kini - 1) * 9, kini * 9).map(t => <Kartu key={t.id} t={t} />)}</div>
      {total > 1 && (
        <div className={`${kartu} flex flex-wrap items-center justify-between gap-3 p-4`}>
          <span className="text-sm text-slate-600">Halaman {kini} dari {total}</span>
          <div className="flex flex-wrap gap-2">{Array.from({ length: total }, (_, i) => <button key={i} onClick={() => setHal(i + 1)} className={`h-10 w-10 rounded-lg text-sm font-bold ${kini === i + 1 ? 'bg-blue-700 text-white' : 'bg-blue-50 text-slate-800'}`}>{i + 1}</button>)}</div>
        </div>
      )}
    </Tata>
  )
}
