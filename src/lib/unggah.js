import { kabari } from '@/lib/umpan'
import { supabase } from '@/lib/supabase'

export async function unggah(file) {
  if (!file?.size) return null
  const { data: { user } } = await supabase.auth.getUser()
  const jalur = `${user.id}/${crypto.randomUUID()}.${file.name.split('.').pop()}`
  const { error } = await supabase.storage.from('gambar').upload(jalur, file)
  if (error) { kabari('Gambar gagal diunggah (maks. 2 MB, JPG/PNG/WEBP): ' + error.message); throw error }
  return supabase.storage.from('gambar').getPublicUrl(jalur).data.publicUrl
}
