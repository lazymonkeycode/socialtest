"use server"
//import UserService from "../service/User";
import NotificationService from "../service/notifications";
/* export async function getNotifications(userId:string) {
 
  try {

    console.log("Fetching notifications for user:", userId);
    const userServicie = new UserService({_id:userId})

    const notificaciones = await userServicie.getNotifications(undefined)

    console.log(notificaciones)
    return { message: 'User followed successfully',
      data:notificaciones
     }

  } catch (error) {
    
    console.log(error,"Error following user")
    return { error: 'Error following user'}
  }
    
} */



export async function markAsRead(notificationId:string) {
 
  try {

   //console.log("Fetching notifications for user:", userId);
    const userServicie = new NotificationService({_id:notificationId})

    const notificaciones = await userServicie.markAsRead()

    console.log(notificaciones)
    return { message: 'User followed successfully',
      data:notificaciones
     }

  } catch (error) {
    
    console.log(error,"Error following user")
    return { error: 'Error following user'}
  }
    
}