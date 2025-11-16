

"use server"
import pb from "../../database/pockebase";
import { cookies } from "next/headers";
import { decrypt } from "../../lib/session";
import Message from "@/lib/database/schemas/message";
import MessagesService from "../service/Messages";
//import FriendRequestService from "../service/FriendRequest";
import mongoose from "mongoose";




export async function getRoomMessages(roomId:string)  {
 

  console.log(mongoose.modelNames())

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


export async function sendMessage(roomId:string,formData: FormData)  {
 
  const type = String(formData.get("type"));
  const text =  String(formData.get("body"));
  const file =  formData.get("file") as File ;
  const from =  String(formData.get("from"));
  const to =  String(formData.get("to"));


  console.log(mongoose.modelNames())

  console.log(text,"asdasldijkasd123")
  try {
     console.log(" messages status:",roomId);
    const messageService = new MessagesService({
      type,body:text,to,from,file
    })
    const messages = await messageService.create(roomId)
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