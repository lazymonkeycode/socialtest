"use server"

import 'server-only'
import { JWTPayload, SignJWT, jwtVerify } from 'jose'
//import { SessionPayload } from '@/app/lib/definitions'
import pb from '@/database/pockebase'

import { cookies } from 'next/headers'
import { User } from '@/app/types/users'
export interface SessionPayload extends JWTPayload  {

  expiredAt?:Date;

}

const secretKey = process.env.SESSION_SECRET
console.log(secretKey,"SESSION KEY")
const encodedKey = new TextEncoder().encode(secretKey)
 

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
  pb.authStore.clear()
  return null
}

export async function createSession(payload: SessionPayload):Promise<string|null> {

  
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

  const token = cookieStore.get("session")
  if(token) return token?.value

  return null
   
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
