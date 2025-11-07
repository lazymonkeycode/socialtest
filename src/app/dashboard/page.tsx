
'use server'  
import { Users, GraduationCap, Settings } from 'lucide-react'
import { getUser,getUsers,editUser,getVerifyUser } from '@/app/actions/users'
import pb from '@/database/pockebase'
import { Suspense } from 'react'


import TeachersSection from '../ui/UsersTable'

export default   async function AdminDashboard() {

  let section = 'teachers'

  const users = [] //await getUsers()
  const user = await getVerifyUser() // usuario actual

/*   const [users, setUsers] = useState<any[]>([])
  const [user, setUser] = useState<any>(null) */
/* 
    const [state1, actionUsers, pending1] = useActionState(getUsers, {
      message:"loading user..."
    })
  
    const [state, actionUser, pending] = useActionState(getUser, {
      message:"loading user..."
    })
   */
/* 
  useEffect(() => {
    async function fetchUsers() {
      actionUsers()
      setUsers(state1)
      console.log(state1,"Users List")
      const authUser =  actionUser()
      console.log(authUser,"Auth User")
      setUser(state)
    }
    fetchUsers()
  }, []) */
  


  
 /*  async function editUserAction(id:string){
    
    alert(id)
    const formData = new FormData()
    formData.append('id',id)
  
    const  res = await editUser(formData)

  } 
 */
  //  console.log(user,"Asdaskdjahsd")
  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md border-r flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Panel Admin{user?.username}</h2>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-left transition ${
              section === 'teachers'
                ? 'bg-blue-100 text-blue-700 font-medium'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users className="w-5 h-5" />
            Docentes
          </button>

          <button
            className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-left transition ${
              section === 'students'
                ? 'bg-blue-100 text-blue-700 font-medium'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <GraduationCap className="w-5 h-5" />
            Estudiantes
          </button>

          <button
            className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-left transition ${
              section === 'settings'
                ? 'bg-blue-100 text-blue-700 font-medium'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Settings className="w-5 h-5" />
            Configuración
          </button>
        </nav>

        <div className="p-4 border-t text-sm text-gray-500">
          © 2025 EduPanel
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto">
        
        {section === 'teachers' && <TeachersSection  users={users} />}
     
        {section === 'students' && <StudentsSection  />}
        {section === 'settings' && <SettingsSection />}
      </main>
    </div>
  )
}

/* ========================================================= */
/* 🧩 Subcomponentes */
/* ========================================================= */


function StudentsSection() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Gestión de Estudiantes</h2>
      <p className="text-gray-600 mb-6">
        Aquí puedes administrar los estudiantes matriculados.
      </p>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Lista de estudiantes</h3>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition">
          + Nuevo Estudiante
        </button>
      </div>

      <div className="bg-white rounded-md shadow border">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Grado</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {/* Aquí podrías mapear estudiantes desde PocketBase */}
            <tr className="border-t">
              <td className="px-4 py-2">Ana Torres</td>
              <td className="px-4 py-2">ana@colegio.com</td>
              <td className="px-4 py-2">4°A</td>
              <td className="px-4 py-2 space-x-2">
                <button className="text-blue-600 hover:underline">Editar</button>
                <button className="text-red-600 hover:underline">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SettingsSection() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Configuración</h2>
      <p className="text-gray-600">Opciones del sistema y perfil del administrador.</p>
    </div>
  )
}
