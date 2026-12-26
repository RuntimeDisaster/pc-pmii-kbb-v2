'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { kabari } from '@/lib/umpan'
import { BERKAS, STATUS_SK } from '@/lib/berkas-sk'
import FormatSK, { unduh } from '@/components/FormatSK'
import Modal, { Tabel, input, utama, biasa } from '@/components/Modal'

export default function SK({ nama }) {
  const [data, setData] = useState([])
  const [x, setX] = useState(null)
  const [sibuk, setSibuk] = useState(false)
  const muat = useCallback(async () => {
    const { data } = await supabase.from('pengajuan_sk').select('*').order('dibuat', { ascending: false })
    setData(data || [])
  }, [])
  useEffect(() => { muat() }, [muat])

  async function buka(k) {
    const tab = window.open('', '_blank')
    const { data, error } = await supabase.storage.from('sk').createSignedUrl(`${x.folder}/${k}.pdf`, 300)
    if (error) { tab?.close(); return kabari('Berkas tidak bisa dibuka') }
    if (tab) tab.location = data.signedUrl
  }

  async function simpan(e) {
    e.preventDefault()
    const d = new FormData(e.target)
    const isi = { status: d.get('status'), catatan: d.get('catatan'), diubah: new Date().toISOString() }
    const f = d.get('sk')
    setSibuk(true)
    const gagal = t => { setSibuk(false); kabari(t) }
    if (f?.size) {
      if (f.type !== 'application/pdf' || f.size > 10485760) return gagal('File SK harus PDF, maksimal 10 MB')
      const jalur = `${x.id}/sk.pdf`
      const { error } = await supabase.storage.from('sk-resmi').upload(jalur, f, { upsert: true, contentType: 'application/pdf' })
      if (error) return gagal('Unggah SK gagal: ' + error.message)
      isi.file_sk = jalur
      isi.status = 'terbit'
    }
    if (isi.status === 'terbit' && !isi.file_sk && !x.file_sk) return gagal('Unggah file SK terlebih dahulu')
    const { error } = await supabase.from('pengajuan_sk').update(isi).eq('id', x.id)
    if (error) return gagal(error.code === '23505' ? 'Komisariat ini sudah punya pengajuan aktif lain' : error.message)
    setSibuk(false); setX(null); muat()
  }

  return (
    <>
      <FormatSK kelola />
      <h2 className="font-bold">Daftar pengajuan</h2>
      <Tabel kepala={['Kode', 'Komisariat', 'Pemohon', 'Tanggal', 'Status', 'Aksi']}>
        {data.map(s => (
          <tr key={s.id}>
            <td className="font-mono">{s.kode}</td><td className="font-semibold">{nama(s.komisariat_id)}</td><td>{s.nama}</td><td>{new Date(s.dibuat).toLocaleDateString('id-ID')}</td><td>{STATUS_SK[s.status]}</td>
            <td><button className={utama} onClick={() => setX(s)}>Periksa</button></td>
          </tr>
        ))}
      </Tabel>
      {x && (
        <Modal judul={`${x.kode} · ${nama(x.komisariat_id)}`} tutup={() => setX(null)}>
          <p className="mb-2 text-sm">{x.nama} · <a className="underline" target="_blank" rel="noreferrer" href={`https://wa.me/62${x.hp.slice(1)}`}>{x.hp}</a></p>
          <div className="mb-4 grid gap-2">{BERKAS.map(([k, t]) => <button key={k} className={`${biasa} text-left`} onClick={() => buka(k)}>{t}</button>)}</div>
          <form onSubmit={simpan} className="space-y-3">
            <select name="status" defaultValue={x.status} className={input}>{Object.entries(STATUS_SK).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            <textarea name="catatan" rows={3} placeholder="Catatan untuk pemohon" defaultValue={x.catatan || ''} className={input} />
            <label className="block text-sm font-semibold">Terbitkan SK (PDF)<input name="sk" type="file" accept="application/pdf" className={input} /><small className="block font-normal">Memilih file otomatis mengubah status menjadi SK diterbitkan.</small></label>
            {x.file_sk && <button type="button" className={biasa} onClick={() => unduh('sk-resmi', x.file_sk, `SK ${x.kode}.pdf`)}>Unduh SK terbit</button>}
            <button disabled={sibuk} className={utama}>{sibuk ? 'Menyimpan...' : 'Simpan'}</button>
          </form>
        </Modal>
      )}
    </>
  )
}
