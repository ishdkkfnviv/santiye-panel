'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const MasrafSchema = z.object({
  santiye_id: z.string().uuid(),
  kategori: z.enum(['malzeme', 'taseron', 'is_makinesi', 'personel', 'vergi', 'diger']),
  alt_kategori: z.string().min(1, 'Alt kategori seçiniz'),
  aciklama: z.string().optional(),
  tutar: z.coerce.number().positive('Tutar 0\'dan büyük olmalıdır'),
  tarih: z.string(),
  odeme_yontemi: z.enum(['banka', 'nakit']).default('nakit'),
})

export async function masrafEkle(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/giris')

  const veri = MasrafSchema.parse({
    santiye_id: formData.get('santiye_id'),
    kategori: formData.get('kategori'),
    alt_kategori: formData.get('alt_kategori'),
    aciklama: formData.get('aciklama') || undefined,
    tutar: formData.get('tutar'),
    tarih: formData.get('tarih'),
    odeme_yontemi: formData.get('odeme_yontemi') || 'nakit',
  })

  const { error } = await supabase.from('masraflar').insert(veri)
  if (error) throw new Error(error.message)

  revalidatePath(`/santiyeler/${veri.santiye_id}`)
  revalidatePath('/')
  redirect(`/santiyeler/${veri.santiye_id}`)
}

export async function masrafSil(id: string, santiyeId: string) {
  const supabase = await createClient()
  await supabase.from('masraflar').delete().eq('id', id)

  revalidatePath(`/santiyeler/${santiyeId}`)
  revalidatePath('/')
}
