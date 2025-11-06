'use server'  
import Navbar from '@/app/ui/Navbar'
import  pb  from '@/database/pockebase'
import {logout} from '@/app/actions/auth'
import { getUser } from '../actions/users'
import { get } from 'http'
import GetUser from '../ui/GetUser'






export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
 

   return (
    <div className="min-h-screen flex flex-col">
       
      <Navbar />
    
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  )
}


