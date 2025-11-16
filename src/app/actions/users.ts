"use server"
import pb from "../../database/pockebase";
import { cookies } from "next/headers";
import { decrypt } from "../../lib/session";

import UserService from "../service/User";


import { PayloadUser } from "../types/users";






export async function getUserRooms(userId:string)  {
 
  try {
    const userServicie = new UserService({_id:userId})
    
    const rooms = await userServicie.getUserRooms()

    return {
      data:rooms
    }
  } catch (error) {
    console.log(error,"Error sending friend request")
  }
    
}


export async function getConnectedFriends(userId:string)  {
 
  try {
    const userServicie = new UserService({_id:userId})
    
    const friendRequest = await userServicie.getConnectedFriends()

    return {data:friendRequest}
  } catch (error) {
    console.log(error,"Error sending friend request")
  }
    
}

export async function getDisconnectedFriends(userId:string)  {
 
  try {
    const userServicie = new UserService({_id:userId})
    
    const friendRequest = await userServicie.getDisconnectedFriends()

    console.log(friendRequest,"disconnected friends")
    return {
      data:friendRequest
    }
  } catch (error) {
    console.log(error,"Error sending friend request")
  }
    
}


export async function isFollower(userId:string,targetId:string)  {
 
  try {
    const userServicie = new UserService({_id:userId})
    
    const friendRequest = await userServicie.isFollower(targetId)

    return {
      data:friendRequest
    }
  } catch (error) {
    console.log(error,"Error sending friend request")
  }
    
}


export async function getFriendRequests(userId:string)  {
 
  try {
    const userServicie = new UserService({_id:userId})
    
    const friendRequest = await userServicie.getFriendRequests()

    return {
      data:friendRequest
    }
  } catch (error) {
    console.log(error,"Error sending friend request")
  }
    
}




export async function sendFriendRequest(from:string,to:string)  {
 
  try {
    const userServicie = new UserService({_id:from})
    
    const user = await userServicie.sendFriendRequest(to)

    return {
      message:"Friend request sent successfully",
      data:user
    }
  } catch (error) {
    console.log(error,"Error sending friend request")
  }
    
}

export async function getNotifications(userId:string) {
 
  try {

    console.log("Fetching notifications for user:", userId);
    const userService = new UserService({_id:userId})

    const notifications = await userService.getNotifications(undefined)

    console.log(notifications)
    return { message: 'User followed successfully',
      data:notifications
     }

  } catch (error) {
    
    console.log(error,"Error following user")
    return { error: 'Error following user'}
  }
    
}

export async function getFollowers(userId:string) {
 
  try {

    const userServicie = new UserService({_id:userId})

    const followers = await userServicie.getFollowers()

    return { message: 'User followed successfully',
      data:followers
     }

  } catch (error) {
    
    console.log(error,"Error following user")
    return { error: 'Error following user'}
  }
    
}

export async function followUser(followerId:string,userId:string) {
 
  try {

    const userServicie = new UserService({_id:followerId})

    await userServicie.followUser(userId)

    return { message: 'User followed successfully' }

  } catch (error) {
    
    console.log(error,"Error following user")
    return { error: 'Error following user'}
  }
    
}

export async function getUserByFilter(filter:{username:string}  ) {
 
  try {
    const userServicie = new UserService({})
    
    const user = await userServicie.getUserByFilter(filter)

    return user
  } catch (error) {
    console.log(error,"Error getting user by filter")
  }
    
}

export async function getUserById(userId:string) {
 
  try {
    const userServicie = new UserService({_id:  userId})
    
    const user = await userServicie.getUserById(userId)
  } catch (error) {
    
  }
    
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