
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
  const cookie = await cookies()
  const cookieValue = cookie.get('session')?.value
  let session;


 
  //console.log(session,"sesiohnnnnnnnnnnnnnnnnnnnn")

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

   /*  if (cookieValue) {
    console.log(session,"asdahsdkjajsdbsseljssdbaasm,,aksjkbasdbkjasdbhkdjkbjk")
    try {
      const user = await pb.collection('users').getOne(session.id)
      console.log(user)
      if (user.verified === false) {
       /*  if (!pb.authStore.isValid) {
          await pb.admins.authWithPassword(
            "huaynocajazmin999@gmail.com",
            "BuenosAires"
          );
        } 
        const update = await pb.collection('users').update(session.id, { verifyEmail: true })
        console.log(update)
      

        console.log(`✅ verifyEmail actualizado a true para ${session.email}`)
      }
    } catch (error) {
      console.error('Error verificando email:', error)
    }
  }
 */
/*   console.log('Path:', path)
  console.log('Is Protected Route:', isProtectedRoute)
  console.log('Is Public Route:', isPublicRoute)
  console.log('Is Admin Route:', isAdminRoute) */

 if(isPublicRoute && cookieValue){
   return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
 }
 
 console.log()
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