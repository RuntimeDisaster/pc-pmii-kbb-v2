'use client'
import { useEffect, useState } from 'react'
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { supabase } from '@/lib/supabase'

const kartu = 'rounded-3xl p-5 shadow-lg transition hover:-translate-y-1'
const WARNA = ['#ffffff', '#7c2d12', '#fed7aa', '#431407']

export default function Grafik({ unit, akun, di, antrean, putuskan, nama, pilih, kelola }) {
  const [hari, setHari] = useState(7)
  const [tulisan, setTulisan] = useState([])
  useEffect(() => { supabase.from('tulisan').select('dibuat, status').order('dibuat', { ascending: false }).limit(1000).then(({ data }) => setTulisan(data || [])) }, [])
  const tren = Array.from({ length: hari }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (hari - 1 - i))
    return { hari: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), tulisan: tulisan.filter(t => new Date(t.dibuat).toDateString() === d.toDateString()).length }
  })
  const pk = unit.filter(u => u.tingkat === 'PK' && di(u.id)).map(k => {
    const rayon = unit.filter(u => u.induk_id === k.id)
    const ids = [k.id, ...rayon.map(r => r.id)]
    return { id: k.id, nama: k.nama, rayon: rayon.length, kader: akun.filter(a => a.peran === 'kader' && a.status === 'disetujui' && ids.includes(a.unit_id)).length }
  })
  const terbanyak = Math.max(1, ...pk.map(k => k.kader))
  const status = ['disetujui', 'menunggu', 'baru', 'ditolak'].map(n => ({ name: n, value: akun.filter(a => a.status === n).length }))

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <section className={`${kartu} bg-gradient-to-br from-fuchsia-800 to-purple-950 text-white md:col-span-2`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><p className="text-sm font-semibold">Publikasi</p><p className="text-3xl font-bold">{tren.reduce((a, b) => a + b.tulisan, 0)} <span className="text-xs font-normal">tulisan dalam {hari} hari</span></p></div>
          <div className="flex rounded-full bg-black/25 p-1 text-xs font-semibold">{[7, 30, 90].map(n => <button key={n} onClick={() => setHari(n)} className={`rounded-full px-3 py-1.5 ${hari === n ? 'bg-white text-slate-900' : ''}`}>{n} hari</button>)}</div>
        </div>
        <ResponsiveContainer width="100%" height={150}><AreaChart data={tren}><XAxis dataKey="hari" stroke="#f5d0fe" fontSize={10} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ borderRadius: 12, color: '#0f172a' }} /><Area type="monotone" dataKey="tulisan" stroke="#fff" strokeWidth={2} fill="#fff" fillOpacity={0.18} /></AreaChart></ResponsiveContainer>
      </section>
      <section className={`${kartu} bg-sky-200 text-slate-900`}>
        <p className="text-sm font-semibold">Kader per Komisariat</p>
        <p className="text-3xl font-bold">{pk.reduce((a, b) => a + b.kader, 0)}</p>
        {pk.slice(0, 4).map(k => <div key={k.id} className="mt-2 text-xs font-semibold"><div className="flex justify-between gap-2"><span className="truncate">{k.nama}</span><span>{k.kader}</span></div><div className="mt-1 h-1.5 rounded-full bg-white"><div className="h-1.5 rounded-full bg-blue-800" style={{ width: `${(k.kader / terbanyak) * 100}%` }} /></div></div>)}
      </section>
      <section className={`${kartu} bg-emerald-900 text-white`}>
        <p className="text-sm font-semibold">Struktur</p>
        <p className="text-3xl font-bold">{pk.length} <span className="text-xs font-normal">komisariat</span></p>
        <p className="text-3xl font-bold">{pk.reduce((a, b) => a + b.rayon, 0)} <span className="text-xs font-normal">rayon</span></p>
        {kelola.length > 0 && <button className="mt-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-950" onClick={() => pilih(kelola.includes('PK') ? 'PK' : kelola[0])}>Kelola {kelola.includes('PK') ? 'PK' : kelola[0]}</button>}
      </section>
      <section className={`${kartu} bg-white/80 md:col-span-2 xl:col-span-3 dark:bg-white/5`}>
        <p className="mb-3 text-sm font-semibold">Menunggu Anda ({antrean.length})</p>
        {antrean.length === 0 && <p className="text-sm text-slate-600 dark:text-slate-300">Tidak ada pendaftar yang menunggu.</p>}
        {antrean.map(o => (
          <div key={o.id} className="flex flex-wrap items-center gap-3 border-t border-slate-200 py-3 dark:border-white/10">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 font-bold text-slate-900">{(o.nama || '?')[0]}</span>
            <span className="min-w-[140px] flex-1 text-sm font-semibold">{o.nama}<small className="block font-normal text-slate-600 dark:text-slate-400">{nama(o.unit_id)} · {o.no_hp}</small></span>
            <button className="rounded-full bg-blue-700 px-4 py-2 text-xs font-bold text-white" onClick={() => putuskan(o.id, true)}>Setujui</button>
            <button className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold dark:border-white/20" onClick={() => putuskan(o.id, false)}>Tolak</button>
          </div>
        ))}
      </section>
      <section className={`${kartu} bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950`}>
        <p className="text-sm font-semibold">Status Akun</p>
        <ResponsiveContainer width="100%" height={140}><PieChart><Pie data={status} dataKey="value" innerRadius={42} outerRadius={62} paddingAngle={3}>{status.map((s, i) => <Cell key={s.name} fill={WARNA[i]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
        <div className="grid grid-cols-2 gap-1 text-xs font-semibold">{status.map((s, i) => <span key={s.name} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: WARNA[i] }} />{s.name} {s.value}</span>)}</div>
      </section>
    </div>
  )
}
