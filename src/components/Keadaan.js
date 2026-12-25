import { Inbox } from 'lucide-react'

export function Kerangka({ jumlah = 3, tinggi = 'h-20' }) {
  return <div aria-busy="true" aria-label="Memuat" className="space-y-3">{Array.from({ length: jumlah }, (_, i) => <div key={i} className={`animate-pulse rounded-2xl bg-slate-400/20 ${tinggi}`} />)}</div>
}

export function Kosong({ teks = 'Belum ada data', bantuan = 'Data akan muncul di sini setelah ditambahkan.' }) {
  return <div className="flex flex-col items-center gap-2 px-4 py-10 text-center"><span className="rounded-full bg-slate-400/15 p-4"><Inbox className="h-7 w-7" /></span><p className="font-semibold">{teks}</p><p className="text-sm opacity-80">{bantuan}</p></div>
}
