

"use server"
import pb from "../../database/pockebase";
import { cookies } from "next/headers";
import { decrypt } from "../../lib/session";
import MessagesService from "../service/Messages";
//import FriendRequestService from "../service/FriendRequest";

export async function sendMessage(requestId:string,status:"accepted" | "rejected")  {
 
  try {
    /* console.log("Updating friend request status:", requestId, status);
    const friendReqService = new FriendRequestService({_id:requestId})
    const friendRequest = await friendReqService.updateFriendRequestStatus(status)
    return {
      data:friendRequest
    } */
  } catch (error) {
    console.log(error,"Error updating friend request status")
  }

}



export async function getRoomMessages(roomId:string)  {
 
  try {
     console.log(" messages status:",roomId);
    const messageService = new MessagesService({})
    const messages = await messageService.getRoomMessages(roomId)
    return {
      data:messages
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