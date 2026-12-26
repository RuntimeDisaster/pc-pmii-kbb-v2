'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react'

const TAUTAN = [['/', 'Beranda'], ['/kabar', 'Kabar Pergerakan'], ['/opini', 'Opini Kader'], ['/tentang', 'Tentang Kami']]

export function Kepala() {
  const jalur = usePathname()
  const [buka, setBuka] = useState(false)
  const item = ([h, t]) => <Link key={h} href={h} onClick={() => setBuka(false)} className={`rounded-full px-4 py-2 text-sm font-semibold ${jalur === h ? 'bg-[#0b3a82] text-white' : 'text-slate-700 hover:bg-blue-100'}`}>{t}</Link>
  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#0b3a82] bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex flex-1 items-center gap-3">
          <img src="/logo-pmii.png" alt="Logo PMII" className="h-11" />
          <span className="leading-tight">
            <span className="flex items-center gap-2 text-lg font-extrabold text-[#0b3a82]">PC PMII <span className="rounded-md border border-amber-300 bg-amber-100 px-2 text-[11px] font-bold text-amber-900">KBB</span></span>
            <span className="hidden text-[10px] font-bold tracking-wide text-slate-600 sm:block">PERGERAKAN MAHASISWA ISLAM INDONESIA</span>
          </span>
        </Link>
        <nav className="hidden gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 lg:flex">{TAUTAN.map(item)}</nav>
        <div className="flex flex-1 justify-end gap-2">
          <Link href="/login" className="flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900 shadow"><ShieldCheck className="h-4 w-4" />Masuk</Link>
          <button aria-label="Menu" aria-expanded={buka} onClick={() => setBuka(!buka)} className="rounded-full p-2 text-[#0b3a82] lg:hidden">{buka ? <X /> : <Menu />}</button>
        </div>
      </div>
      {buka && <nav className="grid gap-1 border-t border-slate-200 p-3 lg:hidden">{TAUTAN.map(item)}</nav>}
    </header>
  )
}

export function Kaki() {
  return (
    <footer className="mt-12 border-t-4 border-amber-400 bg-[#0b1f4d] px-4 py-10 text-center text-sm text-blue-100">
      <p className="text-lg font-bold text-white">PC PMII Kabupaten Bandung Barat</p>
      <div className="mt-3 flex flex-col items-center gap-2 md:flex-row md:justify-center md:gap-6">
        <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-400" />Jl. Raya Cihampelas, Bandung Barat</span>
        <a href="mailto:pmii.bandungbarat@gmail.com" className="flex items-center gap-2"><Mail className="h-4 w-4 text-amber-400" />pmii.bandungbarat@gmail.com</a>
        <a href="tel:+628811335436" className="flex items-center gap-2"><Phone className="h-4 w-4 text-amber-400" />08811335436</a>
      </div>
      <p className="mt-5 text-xs text-blue-200">© {new Date().getFullYear()} PMII Connect</p>
    </footer>
  )
}
