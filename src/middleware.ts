
import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/lib/session'
import { cookies } from 'next/headers'
import pb from '@/database/pockebase'
// 1. Specify protected an/d public routes
const protectedRoutes = ['/','/dashboard', '/foro', '/dinamicas', '/comentarios']
const publicRoutes = ['/auth', 'login', 'signup',]
const adminRoutes = ['/admin']

export default async function middleware(req: NextRequest) {
  // 2. Check if the current route is protected or public
  const path = req.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.includes(path)
  const isPublicRoute = publicRoutes.some(route => path.includes(route))
  const isAdminRoute = adminRoutes.includes(path)

  return NextResponse.next()

  // cookie 
  const cookie = await cookies()
  const cookieValue = cookie.get('session')?.value
  let session;

 // Decrypt session if cookie exists
  if (cookieValue) {
    try {
      session = await decrypt(cookieValue)
      //console.log('Session ID:', session.id)
      
    } catch (error) {
      console.error('Error processing session:', error)
      // Clear invalid session
      session = null
    }
  }


  console.log('Path:', path)
  console.log('Is Protected Route:', isProtectedRoute)
  console.log('Is Public Route:', isPublicRoute)
  console.log('Is Admin Route:', isAdminRoute) 

 if(isPublicRoute && cookieValue){
   return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
 }

 if(isProtectedRoute && !cookieValue){
   return NextResponse.redirect(new URL('/auth/login', req.nextUrl))
 }

  if(isAdminRoute && !cookieValue && session?.role !== 'admin'){
   return NextResponse.redirect(new URL('/notallowed', req.nextUrl))
 }
 
  return NextResponse.next()
}

// Routes Middleware should not run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.[png|ts|img|svg]$).*)'],
}