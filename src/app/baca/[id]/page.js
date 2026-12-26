'use client'
import { useParams } from 'next/navigation'
import Tata, { useTulisan, Gambar, kartu, tgl } from '@/components/Tata'
import { Kerangka, Kosong } from '@/components/Keadaan'

export default function Page() {
  const { id } = useParams()
  const data = useTulisan()
  const t = data && data.find(x => x.id === id)
  return (
    <Tata remah={t?.judul || 'Publikasi'} semua={data || []}>
      {data === null && <Kerangka tinggi="h-48" />}
      {data !== null && !t && <div className={`${kartu} text-slate-700`}><Kosong teks="Tulisan tidak ditemukan" bantuan="Mungkin sudah dihapus atau belum disetujui." /></div>}
      {t && (
        <article className={`${kartu} overflow-hidden`}>
          {t.gambar && <Gambar t={t} className="max-h-[420px] w-full" />}
          <div className="p-6">
            <p className="text-sm font-semibold capitalize text-blue-700">{t.kategori || t.jenis}</p>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 md:text-3xl">{t.judul}</h1>
            <p className="mt-2 text-sm text-slate-600">{t.penulis_nama} · {tgl(t.dibuat)}{t.tanggal && ` · Acara ${tgl(t.tanggal)}, ${t.lokasi || ''}`}</p>
            <p className="mt-5 whitespace-pre-line leading-relaxed text-slate-800">{t.isi}</p>
          </div>
        </article>
      )}
    </Tata>
  )
}
