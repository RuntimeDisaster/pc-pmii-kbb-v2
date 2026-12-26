'use client'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, LogOut, Moon, Search, Sun } from 'lucide-react'

export const kaca = 'border border-white/60 bg-white/70 backdrop-blur-xl shadow-xl shadow-slate-900/10 dark:border-white/10 dark:bg-slate-900/60'

export default function Samping({ grup, menu, pilih, label, ikon, lencana, saya, malam, ganti, keluar }) {
  const [lebar, setLebar] = useState(false)
  const [cari, setCari] = useState('')
  const [tip, setTip] = useState(null)
  const huruf = (saya.nama || saya.email || '?').slice(0, 2).toUpperCase()

  function Item({ m, t = label(m), I = ikon[m], aksi = () => pilih(m), aktif = menu === m, ekor }) {
    return (
      <button aria-label={t} aria-current={aktif ? 'page' : undefined} onClick={aksi} onMouseEnter={e => !lebar && setTip([t, e.currentTarget.getBoundingClientRect().top - e.currentTarget.closest('aside').getBoundingClientRect().top + 6])} onMouseLeave={() => setTip(null)}
        className={`relative flex w-full items-center gap-3 rounded-full border px-3 py-2 text-sm font-medium ${lebar ? '' : 'justify-center'} ${aktif ? 'border-white bg-white shadow-md dark:border-white/20 dark:bg-white/15' : 'border-transparent hover:bg-white/60 dark:hover:bg-white/10'}`}>
        <I className="h-[18px] w-[18px] shrink-0" />
        {lebar && <span className="flex-1 truncate text-left">{t}</span>}
        {lebar && ekor}
        {lencana[m] > 0 && <span className={`rounded-full bg-red-600 text-[10px] font-bold text-white ${lebar ? 'px-2' : 'absolute right-1 top-0 px-1.5'}`}>{lencana[m]}</span>}
      </button>
    )
  }

  return (
    <aside className={`sticky top-3 z-30 m-3 mr-0 hidden h-[calc(100vh-24px)] shrink-0 flex-col rounded-[28px] p-2 transition-[width] duration-300 print:hidden lg:flex ${lebar ? 'w-64' : 'w-[68px]'} ${kaca}`}>
      <button aria-label={lebar ? 'Ciutkan menu' : 'Lebarkan menu'} aria-expanded={lebar} title={lebar ? 'Ciutkan menu' : 'Lebarkan menu'} onClick={() => { setLebar(!lebar); setTip(null); setCari('') }} style={{ top: 'calc(50% - 32px)' }} className="absolute left-full z-20 flex h-16 w-5 items-center justify-center rounded-r-2xl border border-l-0 border-slate-300 bg-white text-slate-700 shadow-md hover:bg-amber-100 dark:border-white/15 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
        {lebar ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      <div className="flex items-center justify-center gap-3 p-1">
        <img src="/logo-pmii.png" alt="Logo PMII" className="h-10 w-10 object-contain" />
        {lebar && <div className="flex-1 leading-tight"><p className="font-bold">PMII Connect</p><p className="text-xs text-slate-600 dark:text-slate-300">PC Bandung Barat</p></div>}
      </div>
      {lebar
        ? <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari menu..." aria-label="Cari menu" className="mx-1 mt-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm dark:border-white/10 dark:bg-white/10" />
        : <Item t="Cari menu" I={Search} aktif={false} aksi={() => setLebar(true)} />}
      <nav className="mt-2 flex-1 space-y-1 overflow-y-auto">
        {grup.map(([n, , , isi]) => {
          const tampil = isi.filter(m => label(m).toLowerCase().includes(cari.toLowerCase()))
          return tampil.length > 0 && (
            <div key={n} className="space-y-1">
              {lebar ? <p className="px-3 pt-3 text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">{n}</p> : <hr className="mx-3 border-slate-300 dark:border-white/15" />}
              {tampil.map(m => <div key={m}>{Item({ m })}</div>)}
            </div>
          )
        })}
      </nav>
      {Item({ t: 'Mode gelap', I: malam ? Sun : Moon, aktif: false, aksi: ganti, ekor: <span className={`h-5 w-9 rounded-full p-0.5 ${malam ? 'bg-blue-600' : 'bg-slate-300'}`}><span className={`block h-4 w-4 rounded-full bg-white transition-transform ${malam ? 'translate-x-4' : ''}`} /></span> })}
      <button aria-label="Pengaturan akun" onClick={() => pilih('Pengaturan')} className="mt-1 flex items-center justify-center gap-3 rounded-full p-1">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-slate-900">{huruf}</span>
        {lebar && <span className="min-w-0 flex-1 text-left leading-tight"><span className="block truncate text-sm font-semibold">{saya.nama || 'Sahabat'}</span><span className="block truncate text-xs text-slate-600 dark:text-slate-300">{saya.email}</span></span>}
      </button>
      {Item({ t: 'Keluar', I: LogOut, aktif: false, aksi: keluar })}
      {tip && !lebar && <span role="tooltip" style={{ top: tip[1] }} className="pointer-events-none absolute left-full z-50 ml-7 whitespace-nowrap rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">{tip[0]}</span>}
    </aside>
  )
}
