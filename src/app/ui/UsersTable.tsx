'use client'
import {useState,useEffect} from "react"
import { useUser } from "../context/UserContext"


export default function TeachersSection({users}:{users:any}) {

   

    const userContext = useUser();
   // console.log(currentUser,"Current User in Teachers Section")
    //console.log(currentUser,"Current User in Teachers Section")
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Gestión de Docentes</h2>
      <p className="text-gray-600 mb-6">
        Aquí puedes ver, agregar o editar los docentes registrados.
      </p>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Lista de docentes</h3>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition">
          + Nuevo Docente {userContext?.currentUser?.email}
        </button>
      </div>

      <div className="bg-white rounded-md shadow border">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Materia</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {/* Aquí podrías mapear docentes desde PocketBase */}
            {users.map((user:any) => (
            <tr key={user.id} className="border-t">
              <td className="px-4 py-2">{user.username}</td>
              <td className="px-4 py-2">{user.email}</td>
              <td className="px-4 py-2">Matemáticas</td>  
              <td className="px-4 py-2 space-x-2">
                <button
                className="text-blue-600 hover:underline">Editar</button>
                <button className="text-red-600 hover:underline">Eliminar</button>
              </td>
            </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}