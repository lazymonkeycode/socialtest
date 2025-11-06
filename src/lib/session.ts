"use server"

import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
//import { SessionPayload } from '@/app/lib/definitions'
import pb from '@/database/pockebase'

import { cookies } from 'next/headers'
 
export type SessionPayload = {_id:string; id: string; email: string; username: string, expiresAt: Date, role:string, verified?:boolean }

const secretKey = process.env.SESSION_SECRET
console.log(secretKey,"SESSION KEY")
const encodedKey = new TextEncoder().encode(secretKey)
 

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
  pb.authStore.clear()
  return null
}

export async function createSession(payload: SessionPayload) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt(payload)
  const cookieStore = await cookies()
 
  console.log('Creating session for user:', payload)
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

 
export async function updateSession() {
  const session = (await cookies()).get('session')?.value
  const payload = await decrypt(session)
 
  if (!session || !payload) {
    return null
  }
 
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
 
  const cookieStore = await cookies()
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expires,
    sameSite: 'lax',
    path: '/',
  })
}

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}
 
export async function decrypt(session: string | undefined = '') {
  try {
    console.log(session,"asdlaksdaasesuasdkjasdas!!!!!");

    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch (error) {
   
    console.log('Failed to verify session',error)
  
    return  {
      error:"session expired"
    }
  }
}
