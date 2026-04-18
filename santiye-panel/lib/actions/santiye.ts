'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const SantiyeSchema = z.object({
  ad: z.string().min(2, 'Şantiye adı en az 2 karakter olmalıdır'),
  konum: z.string().optional(),
  durum: z.enum(['aktif', 'tamamlandi', 'askida']),
  baslangic_tarihi: z.string().optional(),
})

export async function santiyeOlustur(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/giris')

  const veri = SantiyeSchema.parse({
    ad: formData.get('ad'),
    konum: formData.get('konum') || undefined,
    durum: formData.get('durum') || 'aktif',
    baslangic_tarihi: formData.get('baslangic_tarihi') || undefined,
  })

  const { data, error } = await supabase
    .from('santiyeler')
    .insert({ ...veri, user_id: user.id })
    .select('id')
    .single()

  if (error) throw new Error(error.message)

  revalidatePath('/')
  revalidatePath('/santiyeler')
  redirect(`/santiyeler/${data.id}`)
}

export async function santiyeSil(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/giris')

  await supabase.from('santiyeler').delete().eq('id', id).eq('user_id', user.id)

  revalidatePath('/')
  revalidatePath('/santiyeler')
  redirect('/santiyeler')
}

export async function santiyeGuncelle(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/giris')

  const veri = SantiyeSchema.parse({
    ad: formData.get('ad'),
    konum: formData.get('konum') || undefined,
    durum: formData.get('durum') || 'aktif',
    baslangic_tarihi: formData.get('baslangic_tarihi') || undefined,
  })

  await supabase
    .from('santiyeler')
    .update(veri)
    .eq('id', id)
    .eq('user_id', user.id)

  revalidatePath(`/santiyeler/${id}`)
  revalidatePath('/santiyeler')
  revalidatePath('/')
}
