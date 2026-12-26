'use client'
import { useEffect, useState } from 'react'
import { Award, CalendarDays, ChevronRight, PenSquare, Plus, Star } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export const WARNA = { superadmin: 'text-amber-700 dark:text-amber-400', pb: 'text-rose-700 dark:text-rose-400', pkc: 'text-emerald-700 dark:text-emerald-400', pc: 'text-amber-700 dark:text-amber-400', pk: 'text-fuchsia-700 dark:text-fuchsia-400', pr: 'text-sky-700 dark:text-sky-400', kader: 'text-sky-700 dark:text-sky-400' }
const LATAR = { superadmin: 'from-amber-500 to-orange-600 text-white', pb: 'from-rose-500 to-red-700 text-white', pkc: 'from-emerald-500 to-teal-700 text-white', pc: 'from-amber-500 to-orange-600 text-white', pk: 'from-fuchsia-500 to-purple-700 text-white', pr: 'from-sky-500 to-blue-700 text-white', kader: 'from-blue-500 to-indigo-700 text-white' }
const KET = {
  Akun: 'Atur peran dan status akun', 'Kabar Pergerakan': 'Berita dan event', 'Opini Kader': 'Tulis dan kelola opini',
  'Struktur Pengurus': 'Susunan pengurus cabang', 'Pesan Masuk': 'Pesan dari pengunjung', Class: 'Kelas dan peserta', Sertifikat: 'Sertifikat kader',
}
const KOTAK = ['from-blue-100 dark:from-blue-900/50', 'from-purple-100 dark:from-purple-900/50', 'from-emerald-100 dark:from-emerald-900/50', 'from-amber-100 dark:from-amber-900/50', 'from-pink-100 dark:from-pink-900/50']

export default function Ringkasan({ saya, grup, pilih, label, unitKu }) {
  const [angka, setAngka] = useState({ kelas: 0, opini: 0, sertifikat: [] })
  const kader = saya.peran === 'kader'

  useEffect(() => {
    Promise.all([
      supabase.from('peserta').select('kelas_id').eq('user_id', saya.id),
      supabase.from('tulisan').select('id').eq('jenis', 'opini').eq('penulis_id', saya.id),
      supabase.from('sertifikat').select('judul').eq('user_id', saya.id),
    ]).then(([k, o, s]) => setAngka({ kelas: k.data?.length || 0, opini: o.data?.length || 0, sertifikat: s.data || [] }))
  }, [saya.id])

  const menu = grup.flatMap(g => g[3]).filter(m => m !== 'Dashboard')
  const aksi = [
    ['Tulis Berita', 'Kabar Pergerakan', 'bg-blue-600 text-white'], ['Tulis Opini', 'Opini Kader', 'bg-orange-500 text-white'],
    [kader ? 'Gabung Kelas' : 'Buat Kelas', 'Class', 'bg-purple-600 text-white'], [kader ? 'Lihat Sertifikat' : 'Terbitkan Sertifikat', 'Sertifikat', 'bg-emerald-600 text-white'],
  ].filter(a => menu.includes(a[1]))

  return (
    <>
      <div className={`flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-gradient-to-r p-5 text-white ${LATAR[saya.peran]}`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black/25 text-2xl font-bold">{(saya.nama || saya.email)[0].toUpperCase()}</span>
        <div className="flex-1">
          <p className="text-lg font-bold">{saya.nama || saya.email}</p>
          <p className="text-sm text-white">{unitKu}</p>
          <p className="mt-1 flex gap-2 text-xs"><span className="rounded-full bg-black/25 px-2 py-0.5 uppercase">{saya.peran}</span><span className="rounded-full bg-black/25 px-2 py-0.5">Aktif</span></p>
        </div>
      </div>

      {kader && (
        <div className="grid grid-cols-3 gap-3">
          {[['Kelas diikuti', angka.kelas, CalendarDays, 'Class'], ['Opini', angka.opini, PenSquare, 'Opini Kader'], ['Sertifikat', angka.sertifikat.length, Award, 'Sertifikat']].map(([t, n, I, ke], i) => (
            <button key={t} onClick={() => pilih(ke)} className={`rounded-2xl border border-slate-200 dark:border-white/10 bg-gradient-to-br to-transparent p-4 text-left ${KOTAK[i]}`}>
              <I className="mb-2 h-5 w-5 text-slate-600 dark:text-slate-300" /><p className="text-3xl font-extrabold">{n}</p><p className="text-xs text-slate-600 dark:text-slate-300">{t}</p>
            </button>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141d36] p-5">
        <h2 className="mb-3 font-bold">Aksi Cepat</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {aksi.map(([t, ke, w]) => <button key={t} onClick={() => pilih(ke)} className={`flex flex-col items-center gap-1 rounded-xl p-4 text-sm font-semibold text-white ${w}`}><Plus className="h-5 w-5" />{t}</button>)}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-bold">Menu Utama</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {menu.map((m, i) => (
            <button key={m} onClick={() => pilih(m)} className={`flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-gradient-to-br to-transparent p-5 text-left ${KOTAK[i % KOTAK.length]}`}>
              <span className="flex-1"><b>{label(m)}</b><small className="block text-slate-600 dark:text-slate-300">{KET[m] || 'Tambah, ubah, hapus, dan ekspor data'}</small></span>
              <ChevronRight className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </button>
          ))}
        </div>
      </div>

      {kader && (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141d36] p-5">
          <h2 className="mb-3 font-bold">Jenjang Kaderisasi</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {['MAPABA', 'PKD', 'PKL', 'PKN'].map(j => {
              const punya = angka.sertifikat.some(s => new RegExp(`\\b${j}\\b`, 'i').test(s.judul))
              return <div key={j} className={`rounded-xl p-4 text-center ${punya ? 'bg-gradient-to-br from-sky-500 to-emerald-600 text-white' : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300'}`}><Star className="mx-auto mb-1 h-5 w-5" /><b>{j}</b><small className="block">{punya ? 'Selesai' : 'Belum'}</small></div>
            })}
          </div>
        </div>
      )}
    </>
  )
}
