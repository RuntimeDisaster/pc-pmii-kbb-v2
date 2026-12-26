'use client'
import { useCallback, useEffect, useState } from 'react'
import { Award, Bell, Building2, FileCheck2, Image as ImageIcon, Landmark, LayoutGrid, LogOut, Mail, Map, MapPin, Moon, Network, Newspaper, PenSquare, School, Settings, Sun, User, UserCog } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { LEVEL, tingkatKelola, unitKelola, indukPilihan } from '@/lib/akses'
import { kabari } from '@/lib/umpan'
import { Kerangka } from '@/components/Keadaan'
import Samping, { kaca } from '@/components/Samping'
import Grafik from '@/components/Grafik'
import Ringkasan from '@/components/Ringkasan'
import Unit from '@/components/Unit'
import Akun from '@/components/Akun'
import Tulisan from '@/components/Tulisan'
import Struktur from '@/components/Struktur'
import Unggulan from '@/components/Unggulan'
import Pesan from '@/components/Pesan'
import SK from '@/components/SK'
import AjukanSK from '@/components/AjukanSK'
import Pengaturan from '@/components/Pengaturan'
import { Sertifikat } from '@/components/Kegiatan'

const IKON = { Dashboard: LayoutGrid, Akun: UserCog, PB: Landmark, PKC: Map, PC: Building2, PK: School, PR: MapPin, 'Kabar Pergerakan': Newspaper, 'Opini Kader': PenSquare, 'Gambar Unggulan': ImageIcon, 'Struktur Pengurus': Network, 'Pesan Masuk': Mail, Sertifikat: Award, 'Pengajuan SK': FileCheck2, Pengaturan: Settings }
const input = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white'
const utama = 'rounded-full bg-amber-400 px-5 py-3 text-sm font-bold text-slate-900'
const kartu = 'rounded-3xl border border-slate-200 bg-white/80 p-5 dark:border-white/10 dark:bg-white/5'

export default function Dashboard() {
  const [saya, setSaya] = useState(null)
  const [unit, setUnit] = useState([])
  const [akun, setAkun] = useState([])
  const [menu, setMenu] = useState('Dashboard')
  const [pk, setPk] = useState('')
  const [laci, setLaci] = useState(null)
  const [malam, setMalam] = useState(true)
  const [notif, setNotif] = useState(false)
  const [gagal, setGagal] = useState(false)
  const [berita, setBerita] = useState(0)
  useEffect(() => { try { setMalam(localStorage.getItem('malam') !== '0') } catch {} }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', malam)
    return () => document.documentElement.classList.remove('dark')
  }, [malam])
  const ganti = () => { try { localStorage.setItem('malam', malam ? '0' : '1') } catch {} setMalam(!malam) }

  const muat = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return (location.href = '/login')
    const [p, u, a] = await Promise.all([
      supabase.from('profil').select('*').eq('id', session.user.id).single(),
      supabase.from('unit').select('*').order('nama'),
      supabase.from('profil').select('*').order('nama'),
    ])
    if (p.error) return setGagal(true)
    const t = await supabase.from('tulisan').select('id', { count: 'exact', head: true }).eq('jenis', 'berita')
    setBerita(t.count || 0)
    setSaya(p.data); setUnit(u.data || []); setAkun(a.data || [])
  }, [])
  useEffect(() => { muat() }, [muat])

  async function jalankan(permintaan) {
    const { error } = await permintaan
    if (error) kabari(error.message)
    muat()
  }

  if (!saya) return (
    <main className="min-h-screen bg-[#f4f6fb] p-6 text-slate-900 md:p-10">
      {gagal
        ? <div role="alert" className="mx-auto max-w-sm space-y-3 pt-20 text-center"><p className="text-lg font-semibold">Dashboard gagal dimuat</p><p className="text-sm">Periksa koneksi internet, lalu coba lagi.</p><button className="rounded-full bg-[#1e3a8a] px-6 py-3 font-semibold text-white" onClick={() => location.reload()}>Coba lagi</button></div>
        : <div className="mx-auto max-w-7xl space-y-6"><Kerangka jumlah={1} tinggi="h-14" /><Kerangka jumlah={1} tinggi="h-32" /><Kerangka jumlah={3} /></div>}
    </main>
  )
  const nama = id => unit.find(u => u.id === id)?.nama || '-'
  const aktif = saya.status === 'disetujui'
  const admin = aktif && saya.peran !== 'kader'
  const di = id => saya.peran === 'superadmin' || (id && (id === saya.unit_id || di(unit.find(u => u.id === id)?.induk_id)))
  const kelola = tingkatKelola(saya)
  const pusat = aktif && ['superadmin', 'pc'].includes(saya.peran)
  const grup = [
    ['Utama', LayoutGrid, 'bg-blue-600', ['Dashboard', ...(aktif && saya.peran === 'superadmin' ? ['Akun'] : [])]],
    ['Database', School, 'bg-sky-600', kelola],
    ['Konten', Newspaper, 'bg-pink-600', [...(aktif ? ['Kabar Pergerakan', 'Opini Kader'] : []), ...(pusat ? ['Gambar Unggulan', 'Struktur Pengurus', 'Pesan Masuk'] : [])]],
    ['Layanan', Award, 'bg-violet-600', [...(aktif ? ['Sertifikat'] : []), ...(pusat || (aktif && saya.peran === 'pk') ? ['Pengajuan SK'] : [])]],
  ].filter(g => g[3].length)
  const semua = grup.flatMap(g => g[3])
  const label = m => LEVEL.includes(m) ? `Data ${m}` : m === 'Akun' ? 'Kelola Akun' : m
  // menu di luar hak peran tidak bisa dibuka, dari tombol mana pun
  const pilih = m => { if (!semua.includes(m) && m !== 'Pengaturan') return; setMenu(m); setLaci(null); setNotif(false); window.scrollTo({ top: 0 }) }
  const PC = saya.peran === 'superadmin' ? 'Superadmin' : saya.peran === 'kader' ? 'Kader' : saya.peran.toUpperCase()
  const antrean = admin ? akun.filter(a => a.status === 'menunggu' && a.id !== saya.id) : []
  const daftarUnit = unitKelola(saya, unit, menu)
  const induk = indukPilihan(saya, unit, menu)
  const rayon = unit.filter(u => u.induk_id === pk && u.tingkat === 'PR')
  const putuskan = (id, ya) => jalankan(supabase.rpc('putuskan', { p_id: id, p_setuju: ya }))
  const jam = new Date().getHours()
  const Ikon = IKON[menu] || LayoutGrid
  // tombol cepat di bawah; "Lainnya" hanya berisi menu yang belum punya tombol
  const dok = ['Dashboard', ...kelola.slice(0, 1), 'Kabar Pergerakan', 'Opini Kader', 'Sertifikat'].filter(m => semua.includes(m)).slice(0, 4)
  const lainnya = grup.map(([n, , , isi]) => [n, isi.filter(m => !dok.includes(m))]).filter(g => g[1].length)
  const SINGKAT = { Dashboard: 'Beranda', 'Kabar Pergerakan': 'Kabar', 'Opini Kader': 'Opini' }
  const keluar = async () => { await supabase.auth.signOut(); location.href = '/' }
  const bulat = 'rounded-full p-2.5 bg-white/70 dark:bg-white/10'

  function ajukan(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    jalankan(supabase.rpc('ajukan', { p_nama: f.nama, p_hp: f.hp, p_unit: f.rayon || f.komisariat }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-200 via-blue-100 to-amber-100 text-slate-900 lg:flex dark:from-slate-950 dark:via-slate-900 dark:to-blue-950 dark:text-slate-100">
      <Samping {...{ grup, menu, pilih, label, saya, malam, ganti, keluar }} ikon={IKON} lencana={{ Dashboard: antrean.length }} />
      <div className="min-w-0 flex-1 p-3 pb-32 lg:pb-3 lg:pl-8">
        <div className={`rounded-[28px] p-4 md:p-6 ${kaca}`}>
          <header className="mb-5 flex items-center gap-3 print:hidden">
            <span className={`hidden sm:block ${bulat}`}><Ikon className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1"><h1 className="truncate text-xl font-bold md:text-2xl">{menu === 'Dashboard' ? `Selamat ${jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam'}, ${saya.nama || 'Sahabat'}` : label(menu)}</h1><p className="text-xs text-slate-600 dark:text-slate-400">{PC} · {nama(saya.unit_id)}</p></div>
            <button aria-label={malam ? 'Mode terang' : 'Mode gelap'} onClick={ganti} className={`lg:hidden ${bulat}`}>{malam ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <div className="relative">
              <button aria-label="Notifikasi" aria-expanded={notif} onClick={() => setNotif(!notif)} className={bulat}><Bell className="h-5 w-5" />{antrean.length > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{antrean.length}</span>}</button>
              {notif && (
                <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-3xl border border-slate-200 bg-white p-4 text-sm shadow-xl dark:border-white/10 dark:bg-slate-900">
                  <p className="mb-2 font-semibold">Pendaftar menunggu</p>
                  {antrean.length === 0 && <p>Tidak ada notifikasi.</p>}
                  {antrean.slice(0, 5).map(o => <button key={o.id} onClick={() => pilih('Dashboard')} className="block w-full py-2 text-left">{o.nama}</button>)}
                </div>
              )}
            </div>
          </header>

          <main key={menu} className="space-y-5">
        {menu === 'Dashboard' && ['baru', 'ditolak'].includes(saya.status) && (
          <form onSubmit={ajukan} className={`${kartu} max-w-md space-y-3`}>
            <p>{saya.status === 'ditolak' ? 'Pendaftaran ditolak. Periksa data lalu kirim lagi.' : 'Lengkapi pendaftaran kader.'}</p>
            <input name="nama" placeholder="Nama lengkap" required className={input} />
            <input name="hp" type="tel" placeholder="Nomor HP" required className={input} />
            <select name="komisariat" required value={pk} onChange={e => setPk(e.target.value)} className={input}>
              <option value="">Pilih komisariat</option>
              {unit.filter(u => u.tingkat === 'PK').map(u => <option key={u.id} value={u.id}>{u.nama}</option>)}
            </select>
            {rayon.length > 0 && (
              <select name="rayon" required className={input}>
                <option value="">Pilih rayon</option>
                {rayon.map(u => <option key={u.id} value={u.id}>{u.nama}</option>)}
              </select>
            )}
            <button className={utama}>Kirim pendaftaran</button>
          </form>
        )}
            {menu === 'Dashboard' && saya.status === 'menunggu' && <p className={kartu}>Pendaftaran Anda sedang menunggu persetujuan.</p>}
            {menu === 'Dashboard' && admin && <Grafik {...{ unit, akun, di, antrean, putuskan, nama, pilih, kelola }} />}
            {menu === 'Dashboard' && aktif && !admin && <Ringkasan saya={saya} grup={grup} pilih={pilih} label={label} unitKu={nama(saya.unit_id)} />}
            {kelola.includes(menu) && <Unit key={menu} tingkat={menu} daftar={daftarUnit} induk={induk} nama={nama} muat={muat} oleh={`${saya.nama || saya.email} (${PC})`} />}
            {menu === 'Akun' && saya.peran === 'superadmin' && <Akun akun={akun.filter(a => a.id !== saya.id)} unit={unit} nama={nama} muat={muat} />}
            {['Kabar Pergerakan', 'Opini Kader'].includes(menu) && <Tulisan key={menu} opini={menu === 'Opini Kader'} saya={saya} />}
            {menu === 'Sertifikat' && <Sertifikat saya={saya} akun={akun} />}
            {pusat && menu === 'Gambar Unggulan' && <Unggulan />}
            {pusat && menu === 'Struktur Pengurus' && <Struktur />}
            {pusat && menu === 'Pesan Masuk' && <Pesan />}
            {semua.includes(menu) && menu === 'Pengajuan SK' && (saya.peran === 'pk' ? <AjukanSK komisariat={nama(saya.unit_id)} /> : <SK nama={nama} />)}
            {menu === 'Pengaturan' && <Pengaturan saya={saya} muat={muat} unit={nama(saya.unit_id)} />}
          </main>
        </div>
      </div>

      {laci && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setLaci(null)} />}
      <nav aria-label="Navigasi bawah" className="fixed inset-x-2 bottom-3 z-40 mx-auto max-w-xl print:hidden lg:hidden">
        {laci && (
          <div className={`mb-2 max-h-[60vh] overflow-y-auto rounded-3xl p-4 ${kaca}`}>
            {(laci === 'Akun' ? [['Akun saya', ['Pengaturan', 'Keluar']]] : lainnya).map(([n, isi]) => (
              <div key={n} className="mb-3"><p className="mb-2 text-xs font-bold uppercase tracking-widest">{n}</p>
                <div className="grid grid-cols-3 gap-2">{isi.map(m => { const I = m === 'Keluar' ? LogOut : IKON[m]; return <button key={m} onClick={() => m === 'Keluar' ? keluar() : pilih(m)} className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center text-xs font-semibold ${menu === m ? 'bg-blue-700 text-white' : 'bg-white/80 dark:bg-white/10'}`}><I className="h-5 w-5" />{label(m)}</button> })}</div>
              </div>
            ))}
          </div>
        )}
        <div className={`flex justify-around rounded-full p-2 ${kaca}`}>
          {[...dok.map(m => [m, SINGKAT[m] || label(m), IKON[m], () => pilih(m), menu === m]),
            ...(lainnya.length ? [['lainnya', 'Lainnya', LayoutGrid, () => setLaci(laci === 'Menu' ? null : 'Menu'), laci === 'Menu' || lainnya.some(g => g[1].includes(menu))]] : []),
            ['akun', 'Akun', User, () => setLaci(laci === 'Akun' ? null : 'Akun'), laci === 'Akun' || menu === 'Pengaturan']
          ].map(([k, t, I, aksi, nyala]) => (
            <button key={k} onClick={aksi} className="flex min-w-0 flex-1 flex-col items-center gap-0.5">
              <span className={`flex h-10 w-10 items-center justify-center rounded-full ${nyala ? 'bg-blue-700 text-white' : 'bg-white/70 dark:bg-white/10'}`}><I className="h-5 w-5" /></span>
              <span className="max-w-full truncate text-[10px] font-semibold">{t}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
