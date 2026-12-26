'use client'
import { useCallback, useEffect, useState } from 'react'
import { Download, FileText, Trash2, Upload } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { kabari } from '@/lib/umpan'
import { BERKAS } from '@/lib/berkas-sk'
import { Hapus } from '@/components/Modal'

const FORMAT = ['surat-pengajuan', 'ba-rtk', 'ba-formatur', 'struktur', 'cv-pengurus', 'cv-bph', 'database-anggota']

export async function unduh(tempat, jalur, nama) {
  const { data, error } = await supabase.storage.from(tempat).createSignedUrl(jalur, 120, { download: nama })
  if (error) return kabari('Berkas tidak bisa diunduh')
  window.location.assign(data.signedUrl)
}

export default function FormatSK({ kelola }) {
  const [ada, setAda] = useState([])
  const [sibuk, setSibuk] = useState('')
  const [buang, setBuang] = useState(null)
  const muat = useCallback(async () => {
    const { data } = await supabase.storage.from('sk-format').list()
    setAda(data || [])
  }, [])
  useEffect(() => { muat() }, [muat])

  async function unggah(k, input) {
    const f = input.files[0]
    input.value = ''
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf', 'doc', 'docx', 'xls', 'xlsx'].includes(ext) || f.size > 10485760) return kabari('Gunakan PDF, Word, atau Excel, maksimal 10 MB')
    setSibuk(k)
    const lama = ada.filter(x => x.name.startsWith(`${k}.`)).map(x => x.name)
    const { error } = await supabase.storage.from('sk-format').upload(`${k}.${ext}`, f, { upsert: true })
    // berkas lama dengan jenis lain baru dihapus setelah yang baru berhasil terunggah
    const sisa = lama.filter(n => n !== `${k}.${ext}`)
    if (!error && sisa.length) await supabase.storage.from('sk-format').remove(sisa)
    if (error) kabari('Unggah gagal: ' + error.message)
    else kabari('Format berhasil diunggah', 'sukses')
    setSibuk(''); muat()
  }

  const tombol = 'flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold hover:bg-slate-100 dark:border-white/20 dark:hover:bg-white/10'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/80 p-5 dark:border-white/10 dark:bg-white/5">
      <h2 className="font-bold">Format dan contoh berkas</h2>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{kelola ? 'Unggah format agar berkas komisariat seragam (PDF, Word, atau Excel).' : 'Unduh dan ikuti format ini sebelum mengunggah berkas dalam bentuk PDF.'}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {BERKAS.filter(([k]) => FORMAT.includes(k)).map(([k, judul]) => {
          const f = ada.find(x => x.name.startsWith(`${k}.`))
          return (
            <div key={k} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 p-3 dark:border-white/10">
              <FileText className="h-5 w-5 shrink-0" />
              <p className="min-w-[140px] flex-1 text-sm font-semibold">{judul}<small className="block font-normal text-slate-600 dark:text-slate-400">{f ? f.name.split('.').pop().toUpperCase() : 'Belum tersedia'}</small></p>
              {f && <button className={tombol} onClick={() => unduh('sk-format', f.name, `Format ${judul}.${f.name.split('.').pop()}`)}><Download className="h-4 w-4" />Unduh</button>}
              {kelola && <label className={`${tombol} focus-within:ring-2 focus-within:ring-blue-500`}><Upload className="h-4 w-4" />{sibuk === k ? 'Mengunggah...' : f ? 'Ganti' : 'Unggah'}<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" className="sr-only" disabled={!!sibuk} onChange={e => unggah(k, e.target)} /></label>}
              {kelola && f && <button aria-label={`Hapus format ${judul}`} className="p-2 text-red-600" onClick={() => setBuang([f.name, judul])}><Trash2 className="h-4 w-4" /></button>}
            </div>
          )
        })}
      </div>
      {buang && <Hapus apa={`format ${buang[1]}`} tutup={() => setBuang(null)} ya={async () => { const { error } = await supabase.storage.from('sk-format').remove([buang[0]]); if (error) kabari(error.message); setBuang(null); muat() }} />}
    </section>
  )
}
