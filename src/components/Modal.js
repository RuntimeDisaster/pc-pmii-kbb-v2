'use client'
import { Children, useEffect, useRef, useSyncExternalStore } from 'react'
import { ambilSibuk, langganan } from '@/lib/umpan'
import { Kerangka, Kosong } from '@/components/Keadaan'
import { createPortal } from 'react-dom'
import { Pencil, Trash2, X } from 'lucide-react'

export const input = 'w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] px-3 py-2 text-sm text-slate-900 dark:text-slate-100'
export const utama = 'rounded-xl bg-[#f59e0b] px-4 py-2 text-sm font-semibold text-[#0f172a]'
export const biasa = 'rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-sm'

export default function Modal({ judul, tutup, children }) {
  const tutupRef = useRef(tutup)
  tutupRef.current = tutup
  useEffect(() => {
    const tekan = e => e.key === 'Escape' && tutupRef.current()
    const lama = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', tekan)
    return () => { document.body.style.overflow = lama; window.removeEventListener('keydown', tekan) }
  }, [])
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center sm:p-4" onClick={tutup}>
      <div role="dialog" aria-modal="true" aria-label={judul} onClick={e => e.stopPropagation()} className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-[28px] border border-white/60 bg-white text-slate-900 shadow-2xl animate-in slide-in-from-bottom-8 sm:rounded-[28px] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100">
        <span className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" />
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-white/10"><h2 className="flex-1 text-lg font-bold">{judul}</h2><button aria-label="Tutup" onClick={tutup} className="rounded-full bg-slate-100 p-2 dark:bg-white/10"><X className="h-4 w-4" /></button></div>
        <div className="overflow-y-auto p-5 pb-[max(20px,env(safe-area-inset-bottom))] [&_button]:min-h-[44px]">{children}</div>
      </div>
    </div>, document.body)
}

// data tabel ditampilkan sebagai kartu; pemanggil tetap menulis baris <tr><td>
export function Tabel({ kepala, children }) {
  const sibuk = useSyncExternalStore(langganan, ambilSibuk, () => 0)
  const baris = Children.toArray(children)
  if (!baris.length) return <div className="rounded-3xl border border-slate-200 bg-white/70 dark:border-white/10 dark:bg-white/5">{sibuk ? <div className="p-4"><Kerangka tinggi="h-10" /></div> : <Kosong />}</div>
  const judulKe = Math.max(0, kepala.findIndex(k => !['No', 'Urutan', 'Gambar', 'Kode'].includes(k)))
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {baris.map(tr => {
        const sel = Children.toArray(tr.props.children).map(td => td.props.children)
        const aksi = kepala.indexOf('Aksi')
        return (
          <article key={tr.key} className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-white/5">
            <div className="text-base font-bold">{sel[judulKe]}</div>
            <dl className="flex-1 space-y-2 text-sm">
              {kepala.map((k, i) => i !== judulKe && i !== aksi && k !== 'No' && (
                <div key={k} className="flex items-center justify-between gap-3"><dt className="text-slate-600 dark:text-slate-400">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{sel[i]}</dd></div>
              ))}
            </dl>
            {aksi >= 0 && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-3 dark:border-white/10">{sel[aksi]}</div>}
          </article>
        )
      })}
    </div>
  )
}

export function Bar({ children }) {
  return <div className="flex flex-wrap justify-end gap-2 print:hidden">{children}</div>
}

export function Hapus({ apa, tutup, ya }) {
  return (
    <Modal judul="Hapus data" tutup={tutup}>
      <p className="mb-4 text-sm">Yakin ingin menghapus <b className="text-amber-700 dark:text-amber-400">{apa}</b>? Tidak bisa dibatalkan.</p>
      <div className="flex justify-end gap-2"><button className={biasa} onClick={tutup}>Batal</button><button className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white" onClick={ya}>Hapus</button></div>
    </Modal>
  )
}

export function Aksi({ ubah, hapus }) {
  return <>
    <button aria-label="Ubah" className="p-2" onClick={ubah}><Pencil className="h-4 w-4" /></button>
    <button aria-label="Hapus" className="p-2 text-red-700 dark:text-red-400" onClick={hapus}><Trash2 className="h-4 w-4" /></button>
  </>
}
