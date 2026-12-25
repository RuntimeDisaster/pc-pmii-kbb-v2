'use client'
import { useSyncExternalStore } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { ambilPesan, ambilSibuk, langganan, tutupPesan } from '@/lib/umpan'

const kosong = []
export default function Umpan() {
  const pesan = useSyncExternalStore(langganan, ambilPesan, () => kosong)
  const sibuk = useSyncExternalStore(langganan, ambilSibuk, () => 0)
  return (
    <>
      {sibuk > 0 && <div role="progressbar" aria-label="Memuat" className="fixed inset-x-0 top-0 z-[200] h-1 animate-pulse bg-gradient-to-r from-[#1e3a8a] via-[#f59e0b] to-[#1e3a8a] print:hidden" />}
      <div aria-live="polite" className="fixed inset-x-3 top-3 z-[200] flex flex-col items-end gap-2 print:hidden" style={{ pointerEvents: 'none' }}>
        {pesan.map(p => (
          <div key={p.id} role={p.jenis === 'gagal' ? 'alert' : 'status'} style={{ pointerEvents: 'auto' }} className={`flex max-w-sm items-start gap-3 rounded-2xl border p-4 text-sm font-medium shadow-xl animate-in slide-in-from-top-2 ${p.jenis === 'sukses' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}`}>
            {p.jenis === 'sukses' ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <CircleAlert className="h-5 w-5 shrink-0" />}
            <span className="flex-1">{p.teks}</span>
            <button aria-label="Tutup pesan" onClick={() => tutupPesan(p.id)}><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </>
  )
}
