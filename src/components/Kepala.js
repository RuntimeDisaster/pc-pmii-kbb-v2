'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Mail, MapPin, Menu, Phone, LogIn, UserPlus, X } from 'lucide-react'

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
            <span className="block text-lg font-extrabold text-[#0b3a82]">PC PMII</span>
            <span className="block whitespace-nowrap text-xs font-bold text-amber-800">Kab. Bandung Barat</span>
          </span>
        </Link>
        <nav className="hidden gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 lg:flex">{TAUTAN.map(item)}</nav>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Link href="/login" className="hidden items-center gap-2 rounded-full border-2 border-[#0b3a82] px-5 py-2 text-sm font-bold text-[#0b3a82] hover:bg-[#0b3a82] hover:text-white sm:flex"><LogIn className="h-4 w-4" />Masuk</Link>
          <Link href="/daftar" className="hidden items-center gap-2 rounded-full border-2 border-amber-400 bg-amber-400 px-5 py-2 text-sm font-bold text-slate-900 shadow-md hover:bg-amber-300 sm:flex"><UserPlus className="h-4 w-4" />Daftar</Link>
          <button aria-label="Menu" aria-expanded={buka} onClick={() => setBuka(!buka)} className="rounded-full border border-slate-200 p-2 text-[#0b3a82] lg:hidden">{buka ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {buka && (
        <>
          <div className="fixed inset-0 bg-slate-900/30 lg:hidden" onClick={() => setBuka(false)} />
          <div role="dialog" aria-label="Menu" className="absolute right-3 top-full mt-2 w-64 max-w-[calc(100vw-24px)] rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl animate-in fade-in zoom-in-95 lg:hidden">
            <nav className="grid gap-1">{TAUTAN.map(item)}</nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 sm:hidden">
              <Link href="/login" className="rounded-full border-2 border-[#0b3a82] py-2 text-center text-sm font-bold text-[#0b3a82]">Masuk</Link>
              <Link href="/daftar" className="rounded-full border-2 border-amber-400 bg-amber-400 py-2 text-center text-sm font-bold text-slate-900">Daftar</Link>
            </div>
          </div>
        </>
      )}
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
