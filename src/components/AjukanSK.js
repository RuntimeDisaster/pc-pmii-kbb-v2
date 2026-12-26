'use client'
import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, FileUp } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BERKAS, STATUS_SK } from '@/lib/berkas-sk'
import { Kerangka } from '@/components/Keadaan'
import { input, utama } from '@/components/Modal'
import FormatSK, { unduh } from '@/components/FormatSK'

const kartu = 'rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-5'

export default function AjukanSK({ komisariat }) {
  const [riwayat, setRiwayat] = useState(null)
  const [berkas, setBerkas] = useState({})
  const [pesan, setPesan] = useState('')
  const [proses, setProses] = useState('')
  const siap = Object.keys(berkas).length

  const muat = useCallback(async () => {
    const { data } = await supabase.from('pengajuan_sk').select('*').order('dibuat', { ascending: false })
    setRiwayat(data || [])
  }, [])
  useEffect(() => { muat() }, [muat])
  const aktif = riwayat?.some(r => ['diajukan', 'diproses'].includes(r.status))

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
    setProses('Menyiapkan...')
    const gagal = t => { setProses(''); setPesan(t) }
    const folder = crypto.randomUUID()
    for (const [i, [k]] of BERKAS.entries()) {
      setProses(`Mengunggah berkas ${i + 1} dari ${BERKAS.length}...`)
      const { error } = await supabase.storage.from('sk').upload(`${folder}/${k}.pdf`, berkas[k], { contentType: 'application/pdf' })
      if (error) return gagal('Unggah gagal. Periksa koneksi lalu kirim ulang.')
    }
    const { error } = await supabase.rpc('ajukan_sk', { p_nama: d.nama, p_hp: d.hp, p_folder: folder })
    if (error) return gagal(error.message)
    setProses(''); setBerkas({}); muat(); window.scrollTo({ top: 0 })
  }

  if (!riwayat) return <Kerangka />

  return (
    <>
      <p className="text-sm">Permohonan Surat Keputusan Pengurus <b>{komisariat}</b>. Semua berkas wajib PDF, maksimal 10 MB per berkas, dan hanya satu pengajuan aktif.</p>
      {riwayat.map(r => (
        <div key={r.id} className={`${kartu} space-y-1`}>
          <p className="font-bold">{STATUS_SK[r.status]}</p>
          <p className="text-sm">{r.kode} · {new Date(r.dibuat).toLocaleDateString('id-ID')} · {r.nama}</p>
          {r.status === 'terbit' && r.file_sk && <button className={`${utama} !mt-3`} onClick={() => unduh('sk-resmi', r.file_sk, `SK ${komisariat}.pdf`)}>Unduh SK</button>}
          {r.catatan && <p className="whitespace-pre-line text-sm">Catatan admin: {r.catatan}</p>}
        </div>
      ))}
      <FormatSK />
      {!aktif && (
        <form onSubmit={kirim} className={`${kartu} space-y-4`}>
          <h2 className="text-lg font-bold">Formulir Pengajuan</h2>
          <label className="block text-sm font-medium">Nama Lengkap Pemohon *<input name="nama" required minLength={3} maxLength={100} className={input} /></label>
          <label className="block text-sm font-medium">Nomor WhatsApp Aktif *<input name="hp" required inputMode="numeric" pattern="08[0-9]{8,12}" placeholder="08xxxxxxxxxx" className={input} /><small className="font-normal">10–14 digit, diawali 08.</small></label>
          <p className="text-sm font-bold">{siap} / {BERKAS.length} Berkas Siap</p>
          <div className="h-2 rounded-full bg-slate-400/30"><div className="h-2 rounded-full bg-emerald-600 transition-all text-white" style={{ width: `${siap * 10}%` }} /></div>
            {BERKAS.map(([k, t]) => (
              <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 focus-within:ring-2 focus-within:ring-blue-500 ${berkas[k] ? 'border-emerald-500' : 'border-slate-200 dark:border-white/10'}`}>
                {berkas[k] ? <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" /> : <FileUp className="h-6 w-6 shrink-0" />}
                <span className="min-w-0 flex-1 text-sm font-medium">{t} *<small className="block truncate font-normal">{berkas[k]?.name || 'Belum ada file dipilih'}</small></span>
                <span className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold">Pilih File</span>
                <input type="file" accept="application/pdf" className="sr-only" onChange={e => pilih(k, e.target)} />
              </label>
            ))}
          {pesan && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{pesan}</p>}
          <p className="text-sm">Pastikan semua file sudah benar sebelum menekan tombol submit.</p>
          <button disabled={!!proses} className={`${utama} w-full py-3`}>{proses || 'Submit Pengajuan'}</button>
        </form>
      )}
    </>
  )
}
