'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Tata, { useTulisan, kartu } from '@/components/Tata'
import { Kosong } from '@/components/Keadaan'

const isian = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900'

export default function Page() {
  const tulisan = useTulisan()
  const [tab, setTab] = useState('Struktur')
  const [pengurus, setPengurus] = useState<any[]>([])
  const [foto, setFoto] = useState<any[]>([])
  const [status, setStatus] = useState('')
  useEffect(() => {
    supabase.from('struktur').select('*').order('urutan').then(({ data }) => setPengurus(data || []))
    supabase.from('unggulan').select('*').order('urutan').then(({ data }) => setFoto(data || []))
  }, [])
  const galeri = [...foto.map(f => [f.gambar_url, f.judul]), ...(tulisan || []).filter((t: any) => t.gambar).map((t: any) => [t.gambar, t.judul])]

  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('Mengirim...')
    const { error } = await supabase.from('pesan').insert(Object.fromEntries(new FormData(form)))
    setStatus(error ? 'Pesan gagal dikirim. Coba lagi.' : 'Pesan terkirim. Terima kasih.')
    if (!error) form.reset()
  }

  return (
    <Tata remah="Tentang Kami" label="Profil Organisasi" judul="Tentang Kami" isi="Kepengurusan, dokumentasi kegiatan, dan kontak PC PMII Kabupaten Bandung Barat." semua={tulisan || []}>
      <div className={`${kartu} flex flex-wrap gap-2 p-2`}>
        {['Struktur', 'Galeri', 'Kontak'].map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 text-sm font-bold ${tab === t ? 'bg-[#0b3a82] text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{t}</button>)}
      </div>
      {tab === 'Struktur' && (pengurus.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pengurus.map(p => (
            <div key={p.id} className={`${kartu} p-5 text-center`}>
              {p.foto_url ? <img src={p.foto_url} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" /> : <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-800">{p.nama[0]}</span>}
              <p className="mt-3 font-bold text-slate-900">{p.nama}</p><p className="text-sm font-semibold text-blue-700">{p.jabatan}</p>
            </div>
          ))}
        </div>
      ) : <div className={`${kartu} text-slate-700`}><Kosong teks="Struktur belum diisi" /></div>)}
      {tab === 'Galeri' && (galeri.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{galeri.map(([url, t], i) => <figure key={i} className={`${kartu} overflow-hidden`}><img src={url} alt={t} className="h-48 w-full object-cover" /><figcaption className="p-3 text-sm font-semibold text-slate-800">{t}</figcaption></figure>)}</div>
      ) : <div className={`${kartu} text-slate-700`}><Kosong teks="Belum ada foto" /></div>)}
      {tab === 'Kontak' && (
        <form onSubmit={kirim} className={`${kartu} grid gap-3 p-6`}>
          <h2 className="text-lg font-bold text-blue-700">Kirim Pesan</h2>
          <input name="nama" required maxLength={100} placeholder="Nama lengkap" aria-label="Nama lengkap" className={isian} />
          <input name="email" type="email" required maxLength={150} placeholder="Email" aria-label="Email" className={isian} />
          <input name="telepon" maxLength={30} placeholder="No. HP" aria-label="No. HP" className={isian} />
          <input name="subjek" maxLength={150} placeholder="Subjek" aria-label="Subjek" className={isian} />
          <textarea name="pesan" required maxLength={2000} rows={5} placeholder="Pesan" aria-label="Pesan" className={isian} />
          <button disabled={status === 'Mengirim...'} className="rounded-full bg-[#0b3a82] py-3 font-bold text-white">Kirim Pesan</button>
          <p role="status" className="text-sm font-semibold text-slate-700">{status}</p>
        </form>
      )}
    </Tata>
  )
}
