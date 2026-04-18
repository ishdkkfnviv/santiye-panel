'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const HakedisSchema = z.object({
  santiye_id: z.string().uuid(),
  aciklama: z.string().optional(),
  tutar: z.coerce.number().positive('Tutar 0\'dan büyük olmalıdır'),
  tarih: z.string(),
})

export async function hakedisEkle(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/giris')

  const veri = HakedisSchema.parse({
    santiye_id: formData.get('santiye_id'),
    aciklama: formData.get('aciklama') || undefined,
    tutar: formData.get('tutar'),
    tarih: formData.get('tarih'),
  })

  const { error } = await supabase.from('hakedisler').insert(veri)
  if (error) throw new Error(error.message)

  revalidatePath(`/santiyeler/${veri.santiye_id}`)
  revalidatePath('/')
  redirect(`/santiyeler/${veri.santiye_id}`)
}

export async function hakedisSil(id: string, santiyeId: string) {
  const supabase = await createClient()
  await supabase.from('hakedisler').delete().eq('id', id)

  revalidatePath(`/santiyeler/${santiyeId}`)
  revalidatePath('/')
}
