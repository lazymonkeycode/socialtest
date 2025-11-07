'use server'  
import Navbar from '@/app/ui/Navbar'


export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
 

   return (
    <div className="min-h-screen flex flex-col">
     {/*   
      <Navbar /> */}
    
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  )
}


