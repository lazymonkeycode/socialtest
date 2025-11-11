

"use server"
import pb from "../../database/pockebase";
import { cookies } from "next/headers";
import { decrypt } from "../../lib/session";
import MessagesService from "../service/Messages";
//import FriendRequestService from "../service/FriendRequest";

import RoomService from "../service/Room";



export async function getRoomMessages(roomId:string)  {
 
  try {
     console.log(" messages status:",roomId);
    const roomService = new RoomService({_id:roomId})
    const messages = await roomService.getRoomMessages()

    return {
      data:messages
    } 
  } catch (error) {
    console.log(error,"Error updating friend request status")
  }

}


type Room = {
    _id?: string | undefined
    name?: string | undefined
    type?: string  | undefined
    description?: string  | undefined
    owner ?:string | undefined,
    isPrivate:boolean | undefined
}

export async function createRoom({name,type,isPrivate,description,owner}:Room)  {
 
  try {
     console.log("create room:");
    const roomService = new RoomService({name,type,isPrivate,description,owner})
    const room = await roomService.create()

    return {
      data:room,
      message:"room agregado con exito"
    } 
  } catch (error) {
    console.log(error,"Error updating friend request status")
  }

}




/* 
export async function getUserMessages(userId:string)  {
 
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
 */