'use client'
import { Children, useSyncExternalStore } from 'react'
import { ambilSibuk, langganan } from '@/lib/umpan'
import { Kerangka, Kosong } from '@/components/Keadaan'
import { createPortal } from 'react-dom'
import { Pencil, Trash2, X } from 'lucide-react'

export const input = 'w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] px-3 py-2 text-sm text-slate-900 dark:text-slate-100'
export const utama = 'rounded-xl bg-[#f59e0b] px-4 py-2 text-sm font-semibold text-[#0f172a]'
export const biasa = 'rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-sm'

export default function Modal({ judul, tutup, children }) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={tutup}>
      <div role="dialog" aria-label={judul} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141d36] p-5 text-slate-900 dark:text-slate-100 shadow-2xl animate-in fade-in zoom-in-95" onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex justify-between"><h2 className="font-bold">{judul}</h2><button aria-label="Tutup" onClick={tutup}><X className="h-4 w-4" /></button></div>
        {children}
      </div>
    </div>, document.body)
}

export function Tabel({ kepala, children }) {
  const sibuk = useSyncExternalStore(langganan, ambilSibuk, () => 0)
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141d36]">
      <table className="w-full text-left text-sm [&_td]:p-4 [&_th]:p-4 [&_tbody_tr]:border-t [&_tbody_tr]:border-slate-200 dark:[&_tbody_tr]:border-white/10 [&_tbody_tr:hover]:bg-blue-50 dark:[&_tbody_tr:hover]:bg-white/5">
        <thead className="bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300"><tr>{kepala.map(k => <th key={k}>{k}</th>)}</tr></thead>
        <tbody>
          {Children.toArray(children).length ? children : <tr><td colSpan={kepala.length}>{sibuk ? <Kerangka jumlah={3} tinggi="h-10" /> : <Kosong />}</td></tr>}
        </tbody>
      </table>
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
