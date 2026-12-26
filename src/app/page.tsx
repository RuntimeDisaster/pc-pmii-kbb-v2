'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import Publikasi from '@/components/Publikasi'

export default function Page() {
  const [slide, setSlide] = useState<any[]>([])
  const [i, setI] = useState(0)
  useEffect(() => { supabase.from('unggulan').select('*').order('urutan').then(({ data }) => setSlide(data || [])) }, [])
  useEffect(() => {
    if (slide.length < 2) return
    const t = setTimeout(() => setI((i + 1) % slide.length), 6000)
    return () => clearTimeout(t)
  }, [i, slide.length])
  const s = slide[i] || { judul: 'PC PMII Kabupaten Bandung Barat', teks: 'Membentuk pribadi muslim Indonesia yang bertakwa, berbudi luhur, berilmu, cakap, dan bertanggung jawab.' }
  const tautan = /^(\/|https:\/\/)/.test(s.tautan || '') ? s.tautan : '/tentang'
  const geser = (n: number) => setI((i + n + slide.length) % slide.length)

  const unggulan = (
    <section className="relative mt-4 flex min-h-[360px] items-end overflow-hidden rounded-3xl bg-[#0b3a82] bg-cover bg-center p-6 text-white md:p-10" style={s.gambar_url ? { backgroundImage: `linear-gradient(0deg, rgba(8,27,68,.92), rgba(8,27,68,.3)), url("${s.gambar_url}")` } : undefined}>
      <div className="max-w-2xl pb-8">
        <h1 className="text-3xl font-extrabold md:text-5xl">{s.judul}</h1>
        <p className="mt-3 text-blue-50">{s.teks}</p>
        <Link href={tautan} className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 font-bold text-slate-900">Selengkapnya<ArrowRight className="h-4 w-4" /></Link>
      </div>
      {slide.length > 1 && (
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button aria-label="Sebelumnya" onClick={() => geser(-1)} className="rounded-full border border-white p-2"><ArrowLeft className="h-4 w-4" /></button>
          <button aria-label="Berikutnya" onClick={() => geser(1)} className="rounded-full border border-white p-2"><ArrowRight className="h-4 w-4" /></button>
        </div>
      )}
    </section>
  )
  return <Publikasi atas={unggulan} remah="Publikasi" />
}
