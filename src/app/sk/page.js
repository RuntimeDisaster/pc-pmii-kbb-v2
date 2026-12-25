'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, FileUp, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BERKAS } from '@/lib/berkas-sk'
import { Kepala, Kaki } from '@/components/Kepala'

const input = 'w-full rounded-xl border border-slate-300 px-3 py-3 text-sm'
const kartu = 'rounded-3xl border border-slate-200 bg-[#fff] p-6'

export default function Page() {
  const [komisariat, setKomisariat] = useState([])
  const [berkas, setBerkas] = useState({})
  const [pesan, setPesan] = useState('')
  const [proses, setProses] = useState('')
  const [kode, setKode] = useState('')
  const siap = Object.keys(berkas).length

  useEffect(() => { supabase.from('unit').select('id, nama').eq('tingkat', 'PK').order('nama').then(({ data }) => setKomisariat(data || [])) }, [])

  function pilih(k, el) {
    const f = el.files[0]
    const baru = { ...berkas }
    delete baru[k]
    setPesan('')
    if (f && (f.type !== 'application/pdf' || f.size > 10 * 1024 * 1024)) { el.value = ''; setPesan('Berkas harus PDF dan maksimal 10 MB.') }
    else if (f) baru[k] = f
    setBerkas(baru)
  }

  async function kirim(e) {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    setPesan('')
    if (siap < BERKAS.length) return setPesan(`Masih ada ${BERKAS.length - siap} berkas yang belum dipilih.`)
    setProses('Memeriksa pengajuan...')
    const gagal = t => { setProses(''); setPesan(t) }
    const cek = await supabase.rpc('sk_aktif', { p_komisariat: d.komisariat })
    if (cek.error) return gagal('Tidak bisa memeriksa pengajuan. Coba lagi.')
    if (cek.data) return gagal('Komisariat ini masih punya pengajuan aktif. Cek statusnya dengan kode pengajuan.')
    const folder = crypto.randomUUID()
    for (const [i, [k]] of BERKAS.entries()) {
      setProses(`Mengunggah berkas ${i + 1} dari ${BERKAS.length}...`)
      const { error } = await supabase.storage.from('sk').upload(`${folder}/${k}.pdf`, berkas[k], { contentType: 'application/pdf' })
      if (error) return gagal('Unggah gagal. Periksa koneksi lalu kirim ulang.')
    }
    const { data, error } = await supabase.rpc('ajukan_sk', { p_nama: d.nama, p_hp: d.hp, p_komisariat: d.komisariat, p_folder: folder })
    if (error) return gagal(error.message)
    setProses(''); setKode(data); window.scrollTo({ top: 0 })
  }

  return (
    <main className="terang min-h-screen">
      <Kepala />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#0f1f4d] to-[#1e40af] p-8 text-[#fff]">
          <p className="text-xs font-bold tracking-widest text-[#fbbf24]">PERMOHONAN SK</p>
          <p className="mt-2 font-serif text-3xl font-bold">Ajukan SK Pengurus Komisariat</p>
          <p className="mt-2 text-sm text-[#dbeafe]">Lengkapi data pemohon dan seluruh dokumen persyaratan. Siapkan semua berkas dalam format PDF agar verifikasi berjalan cepat dan tertata.</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-[#fef3c7]"><li>Semua berkas wajib PDF</li><li>Maksimal 10 MB per file</li><li>1 komisariat hanya 1 pengajuan aktif</li></ul>
        </div>
        <div className={`${kartu} flex flex-wrap items-center gap-4`}>
          <div className="flex-1"><h2 className="font-bold">Sudah pernah mengajukan?</h2><p className="text-sm">Gunakan kode pengajuan untuk melihat status dan catatan admin.</p></div>
          <Link href="/sk/status" className="flex items-center gap-2 rounded-full border border-[#1e3a8a] px-5 py-3 text-sm font-semibold"><Search className="h-4 w-4" />Cek Status Pengajuan</Link>
        </div>
        {kode ? (
          <div role="status" className={`${kartu} space-y-3 text-center`}>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 className="text-xl font-bold">Pengajuan terkirim</h2>
            <p className="text-sm">Catat kode ini. Kode dipakai untuk mengecek status dan tidak dikirim ke WhatsApp.</p>
            <p className="select-all rounded-2xl border-2 border-dashed border-[#f59e0b] p-4 font-mono text-2xl font-bold">{kode}</p>
            <button className="rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-[#fff]" onClick={() => navigator.clipboard.writeText(kode)}>Salin kode</button>
          </div>
        ) : (
          <form onSubmit={kirim} className={`${kartu} space-y-4`}>
            <div><h2 className="text-xl font-bold">Formulir Pengajuan</h2><p className="text-sm">Isi hanya jika komisariat Anda belum punya pengajuan aktif.</p></div>
            <label className="block text-sm font-medium">Nama Lengkap Pemohon *<input name="nama" required minLength={3} maxLength={100} className={input} /></label>
            <label className="block text-sm font-medium">Nomor WhatsApp Aktif *<input name="hp" required inputMode="numeric" pattern="08[0-9]{8,12}" placeholder="08xxxxxxxxxx" className={input} /><small className="font-normal">10–14 digit, diawali 08.</small></label>
            <label className="block text-sm font-medium">Komisariat *<select name="komisariat" required className={input}><option value="">Pilih komisariat</option>{komisariat.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}</select></label>
            <div className="sticky top-24 z-10 rounded-2xl border border-slate-200 bg-[#fff] p-3">
              <p className="text-sm font-bold">{siap} / {BERKAS.length} Berkas Siap</p>
              <div className="mt-2 h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-emerald-600 transition-all" style={{ width: `${siap * 10}%` }} /></div>
            </div>
            <p className="text-sm">Semua dokumen wajib diunggah dalam format PDF (maksimal 10 MB per file).</p>
            {BERKAS.map(([k, t]) => (
              <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 focus-within:ring-2 focus-within:ring-blue-500 ${berkas[k] ? 'border-emerald-500' : 'border-slate-200'}`}>
                {berkas[k] ? <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" /> : <FileUp className="h-6 w-6 shrink-0" />}
                <span className="min-w-0 flex-1 text-sm font-medium">{t} *<small className="block truncate font-normal">{berkas[k]?.name || 'Belum ada file dipilih'}</small></span>
                <span className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold">Pilih File</span>
                <input type="file" accept="application/pdf" className="sr-only" onChange={e => pilih(k, e.target)} />
              </label>
            ))}
            {pesan && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{pesan}</p>}
            <p className="text-sm">Pastikan semua file sudah benar sebelum menekan tombol submit.</p>
            <button disabled={!!proses} className="w-full rounded-full bg-[#f59e0b] py-3 font-bold text-[#0f172a]">{proses || 'Submit Pengajuan'}</button>
          </form>
        )}
      </div>
      <Kaki />
    </main>
  )
}
