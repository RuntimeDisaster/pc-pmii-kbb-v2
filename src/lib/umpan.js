// satu tempat untuk status memuat dan pesan berhasil/gagal
let pesan = [], sibuk = 0, id = 0
const pendengar = new Set()
const siar = () => pendengar.forEach(f => f())
export const langganan = f => { pendengar.add(f); return () => pendengar.delete(f) }
export const ambilPesan = () => pesan
export const ambilSibuk = () => sibuk

export function tutupPesan(n) { pesan = pesan.filter(p => p.id !== n); siar() }
export function kabari(teks, jenis = 'gagal') {
  if (pesan.some(p => p.teks === teks)) return
  const n = ++id
  pesan = [...pesan, { id: n, teks, jenis }]
  siar()
  setTimeout(() => tutupPesan(n), jenis === 'sukses' ? 3000 : 7000)
}

export async function pantau(url, opsi = {}) {
  const alamat = String(url?.url || url)
  const metode = (opsi.method || 'GET').toUpperCase()
  const baca = metode === 'GET' || metode === 'HEAD'
  sibuk++; siar()
  try {
    const res = await fetch(url, opsi)
    if (alamat.includes('/rest/v1/')) {
      const ubah = !baca && (!alamat.includes('/rpc/') || /\/rpc\/(ajukan|putuskan|atur_akun|ubah_profil)/.test(alamat))
      if (res.ok && ubah) kabari('Perubahan berhasil disimpan', 'sukses')
      if (!res.ok && baca) kabari('Data gagal dimuat. Muat ulang halaman untuk mencoba lagi.')
    }
    return res
  } catch (e) {
    kabari('Tidak ada koneksi. Periksa internet Anda lalu coba lagi.')
    throw e
  } finally { sibuk--; siar() }
}
