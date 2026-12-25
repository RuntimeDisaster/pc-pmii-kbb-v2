import { kabari } from '@/lib/umpan'
const aman = x => String(x ?? '-').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// membuka jendela baru berisi laporan resmi, lalu memanggil dialog cetak / Simpan sebagai PDF
export function cetak({ judul, kolom, baris, oleh }) {
  const w = window.open('', '_blank')
  if (!w) return kabari('Izinkan pop-up untuk mencetak.')
  const kini = new Date()
  const tanggal = kini.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${aman(judul)}</title><style>
@page{size:A4;margin:15mm}
body{font-family:"Times New Roman",serif;color:#000;margin:0}
.kop{display:flex;align-items:center;gap:16px;border-bottom:4px double #000;padding-bottom:10px;text-align:center}
.kop img{width:80px}.kop div{flex:1;padding-right:80px}
h1{font-size:15px;margin:0}h2{font-size:19px;margin:2px 0}p{margin:2px 0;font-size:12px}
h3{text-align:center;text-transform:uppercase;font-size:14px;margin:18px 0 10px;text-decoration:underline}
table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #000;padding:5px 7px;text-align:left}
th{background:#e8edfb;-webkit-print-color-adjust:exact;print-color-adjust:exact}thead{display:table-header-group}tr{break-inside:avoid}
.ttd{margin:32px 0 0 auto;width:230px;text-align:center;break-inside:avoid}
.ket{margin-top:30px;border-top:1px solid #999;padding-top:6px;font-size:10px;color:#444}
</style></head><body>
<div class="kop"><img src="${location.origin}/logo-pmii.png" alt=""><div>
<h1>PERGERAKAN MAHASISWA ISLAM INDONESIA</h1><h2>PENGURUS CABANG KABUPATEN BANDUNG BARAT</h2>
<p>Jl. Raya Cihampelas, Bandung Barat · pmii.bandungbarat@gmail.com · 08811335436</p></div></div>
<h3>${aman(judul)}</h3>
<table><thead><tr><th>No</th>${kolom.map(k => `<th>${aman(k)}</th>`).join('')}</tr></thead>
<tbody>${baris.map((r, i) => `<tr><td>${i + 1}</td>${r.map(x => `<td>${aman(x || '-')}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p>Jumlah data: ${baris.length}</p>
<div class="ttd"><p>Bandung Barat, ${tanggal}</p><p>Mengetahui,</p><br><br><br><p>( ................................ )</p></div>
<div class="ket">Dicetak pada ${tanggal} pukul ${kini.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} oleh ${aman(oleh)} dari aplikasi PMII Connect (${aman(location.host)}).</div>
</body></html>`)
  w.document.close()
  const img = w.document.querySelector('img')
  const jalan = () => { w.focus(); w.print() }
  if (img.complete) jalan(); else img.onload = img.onerror = jalan
}
