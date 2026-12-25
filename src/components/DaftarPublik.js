'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Kerangka, Kosong } from '@/components/Keadaan'
import { supabase } from '@/lib/supabase'
import { Kepala as Navbar, Kaki as Footer } from '@/components/Kepala'

export default function DaftarPublik({ judul, jenis, id }) {
  const [data, setData] = useState(null)
  useEffect(() => {
    let q = supabase.from('tulisan').select('*').eq('status', 'disetujui').order('dibuat', { ascending: false })
    q = id ? q.eq('id', id) : q.in('jenis', jenis.split(','))
    q.then(({ data, error }) => setData(error ? false : data || []))
  }, [id, jenis])

  return (
    <main className="terang min-h-screen text-white">
      <Navbar />
      <section className="mx-auto max-w-3xl space-y-4 px-4 pt-8 pb-24">
        {judul && <div className="rounded-3xl bg-gradient-to-br from-[#0f1f4d] to-[#1e40af] p-8 text-center"><p className="font-serif text-3xl font-bold text-[#fff]">{judul}</p><p className="mt-1 text-sm text-[#dbeafe]">PC PMII Kabupaten Bandung Barat</p></div>}
        {data === null && <Kerangka tinggi="h-32" />}
        {data === false && <div role="alert" className="text-center"><p className="font-semibold">Tulisan gagal dimuat.</p><button className="mt-3 rounded-full bg-[#1e3a8a] px-5 py-2 text-sm text-[#fff]" onClick={() => location.reload()}>Coba lagi</button></div>}
        {data?.length === 0 && <Kosong teks="Belum ada tulisan" bantuan="Tulisan yang sudah disetujui akan tampil di sini." />}
        {data && data.map(t => (
          <article key={t.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            {t.gambar && <img src={t.gambar} alt="" className="mb-3 w-full rounded-xl" />}
            <h2 className="text-xl font-semibold">{id ? t.judul : <Link href={`/baca/${t.id}`}>{t.judul}</Link>}</h2>
            <p className="text-sm text-[#f59e0b]">{t.penulis_nama} · {t.tanggal ? `${t.tanggal} · ${t.lokasi || ''}` : t.dibuat.slice(0, 10)}</p>
            <p className={`mt-2 whitespace-pre-line text-white/80 ${id ? '' : 'line-clamp-3'}`}>{t.isi}</p>
          </article>
        ))}
      </section>
      <Footer />
    </main>
  )
}
