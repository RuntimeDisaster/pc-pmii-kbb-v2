'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, Home, Info, Mail, MapPin, Menu, Newspaper, PenLine, Phone, X } from 'lucide-react'

const TAUTAN = [['/', 'Beranda', Home], ['/kabar', 'Kabar Pergerakan', Newspaper], ['/opini', 'Opini Kader', PenLine], ['/tentang', 'Tentang Kami', Info], ['/sk', 'Permohonan SK', FileText]]

export function Kepala() {
  const jalur = usePathname()
  const [buka, setBuka] = useState(false)
  const item = ([h, t, I]) => (
    <Link key={h} href={h} onClick={() => setBuka(false)} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${jalur === h ? 'bg-[#1e3a8a] text-[#fff] shadow-md' : 'text-slate-600 hover:bg-[#fef3c7] hover:text-[#0f1f4d]'}`}><I className="h-4 w-4" />{t}</Link>
  )
  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-[#fff]/90 px-4 py-2 shadow-lg shadow-blue-900/10 backdrop-blur">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex flex-1 items-center gap-2"><img src="/logo-pmii.png" alt="Logo PMII" className="h-10" /><span className="font-serif font-bold leading-tight text-[#1e3a8a]">PMII Connect<small className="block font-sans text-[11px] font-normal text-slate-500">Kab. Bandung Barat</small></span></Link>
          <nav className="hidden gap-1 lg:flex">{TAUTAN.map(item)}</nav>
          <div className="flex flex-1 justify-end gap-2">
            <Link href="/login" className="hidden rounded-full border border-[#1e3a8a] px-4 py-2 text-sm font-semibold text-[#1e3a8a] hover:bg-[#e8edfb] sm:block">Masuk</Link>
            <Link href="/daftar" className="rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-4 py-2 text-sm font-semibold text-[#0f172a] shadow">Daftar</Link>
            <button aria-label="Menu" aria-expanded={buka} onClick={() => setBuka(!buka)} className="rounded-full p-2 text-[#1e3a8a] lg:hidden">{buka ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
        {buka && <nav className="mt-2 grid gap-1 border-t border-slate-200 pt-2 lg:hidden">{TAUTAN.map(item)}{item(['/login', 'Masuk', Home])}</nav>}
      </div>
    </header>
  )
}

export function Kaki() {
  return (
    <footer className="bg-[#0f1f4d] px-4 py-10 text-center text-sm text-blue-100">
      <p className="font-serif text-lg font-bold text-[#fff]">PC PMII Kabupaten Bandung Barat</p>
      <div className="mt-3 flex flex-col items-center gap-2 md:flex-row md:justify-center md:gap-6">
        <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#f59e0b]" />Jl. Raya Cihampelas, Bandung Barat</span>
        <a href="mailto:pmii.bandungbarat@gmail.com" className="flex items-center gap-2"><Mail className="h-4 w-4 text-[#f59e0b]" />pmii.bandungbarat@gmail.com</a>
        <a href="tel:+628811335436" className="flex items-center gap-2"><Phone className="h-4 w-4 text-[#f59e0b]" />08811335436</a>
      </div>
      <p className="mt-5 text-xs text-blue-200/70">© {new Date().getFullYear()} PMII Connect</p>
    </footer>
  )
}
