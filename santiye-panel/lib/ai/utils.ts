import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function requireAiUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      user: null,
      supabase,
      response: NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 }),
    }
  }

  return { user, supabase, response: null }
}

export function extractJsonPayload(input: string) {
  const trimmed = input.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  return fenced ? fenced[1].trim() : trimmed
}