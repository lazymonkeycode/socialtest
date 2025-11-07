"use server"
import pb from "../../database/pockebase";
import { cookies } from "next/headers";
import { decrypt } from "../../lib/session";
import { JWTPayload } from "jose";

export interface PayloadUser extends JWTPayload {
    _id: string;
    username: string;
    email: string;
    password?:string;
    // otros campos relevantes del usuario
}

export async function getUser() {
 
  const cookie = await cookies()
  const session = cookie.get('session')?.value
    
  if(!session) return null

 // console.log(session,"sessionnnnnnnnnnnnnnnnnnnnnnnnnnnnn")
    const payload = await decrypt(session)


    if(!payload?._id) return null


     // const user = await pb.collection('users').getOne(payload?.id, { cache: 'no-store',  $cancelKey: null, // ✅ disables auto-cancellation});

      //console.log(user,"Fetched User in getUser Action")

    return payload
    
}


export async function getToken() {
 
  const cookie = await cookies()
  const session = cookie.get('session')?.value
    
  return session ? session :null
    
}

export async function getVerifyUser() {
 
  const cookie = await cookies()
  const session = cookie.get('session')?.value

  if(!session) return null

    const payload = await decrypt(session ) as PayloadUser

   // console.log(payload,"asdasdhaksjdhasdkjashdkajsdhaksjdhaksdjahskjashdkajsdh")

    if(!payload?.id) return null
      
    return payload
    
}


export async function editUser( formData: FormData) {
 
  try {
    const id = formData.get('id') as string


    console.log(id,"Editing User ID")
   const user =await  pb.collection('users').update(id, {
     email:"pepepupasdasdasdu@gmail.com" ,
     
   })

   console.log(user,"Updated User")

   return {
   
    message:"asdkasdasjkd"
   }
  } catch (error:any) {
    console.log(error,"Error updating user")
    console.log(error.response)
    return { error: 'Error updating user' }
  }
   
}





export async function getUsers() {
  try {
    console.log("Fetching users...")
    const result = await pb.collection('users').getList(1, 50, {
      sort: '-created',
      fields: 'id,username,email,created',
    })
    console.log(result.items,"Result Items")
    return result.items

  } catch (error:any) {
    console.error('Error al obtener usuarios:', error)
    throw new Error('No se pudieron obtener los usuarios')
  }
}