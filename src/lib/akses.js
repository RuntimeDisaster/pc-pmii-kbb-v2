// satu-satunya aturan: admin hanya mengelola tingkat tepat di bawah unitnya sendiri
const BAWAH = { pb: 'PKC', pkc: 'PC', pc: 'PK', pk: 'PR' }
export const LEVEL = ['PB', 'PKC', 'PC', 'PK', 'PR']

export function tingkatKelola(saya) {
  if (saya?.status !== 'disetujui') return []
  if (saya.peran === 'superadmin') return LEVEL
  return BAWAH[saya.peran] ? [BAWAH[saya.peran]] : []
}
export const unitKelola = (saya, unit, tingkat) => !tingkatKelola(saya).includes(tingkat) ? [] :
  unit.filter(u => u.tingkat === tingkat && (saya.peran === 'superadmin' || u.induk_id === saya.unit_id))
export const indukPilihan = (saya, unit, tingkat) => !tingkatKelola(saya).includes(tingkat) ? [] :
  unit.filter(u => u.tingkat === LEVEL[LEVEL.indexOf(tingkat) - 1] && (saya.peran === 'superadmin' || u.id === saya.unit_id))
