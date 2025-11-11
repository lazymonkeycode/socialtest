

import { User as UserDef } from '../types/users'
import bcrypt from 'bcrypt'
import { UserServiceInterface } from '../types/users'
import Notification from '@/lib/database/schemas/notification'
import FriendRequest from '@/lib/database/schemas/friendRequest'

import User from '../../lib/database/schemas/user'

class FriendRequestService {
    _id: string | undefined
    to: string | undefined
    from: string  | undefined
    createdAt: Date | undefined
   

    constructor({ _id,to,from,createdAt}: {to?:string,from?:string,_id?:string,createdAt?:Date}) {
        this.to = to
        this.from = from
        this.createdAt=createdAt
        this._id=_id
    }
    

    async updateFriendRequestStatus(status:"accepted" | "rejected"):Promise<FriendRequestService> {
        // Lógica de registro de usuario

        console.log(this._id,"Updating friend request id")
        console.log(status,"New status")
        const friendRequest = await FriendRequest.findById(this._id );
        const from = await User.findById(friendRequest?.from);
        const to = await User.findById( friendRequest?.to);

        if (!friendRequest) {
            throw new Error('Friend request does not exist ');
        }   
        friendRequest.status = status;
        await friendRequest.save();
        if(status === "accepted"){
            from?.friends.push(to?._id!);
            to?.friends.push(from?._id!);
            await from?.save();
            await to?.save();
        }
        
        return  JSON.parse(JSON.stringify(friendRequest));
    }

    async sendFriendRequest(to:string):Promise<UserDef> {
        // Lógica de registro de usuario
       
        console.log(this._id,"Sending friend request from user id")
        console.log(to,"to user id")
        const existingUser = await User.findById(this._id );
        const toUser = await User.findById(to);

        if (!existingUser || !toUser) {
            throw new Error('this user doenst exists ');
        }

        console.log(existingUser,"existing user sending friend request")
        console.log(toUser,"to user receiving friend request")

        const newFriendRequest = new FriendRequest({
            from: existingUser._id,
            to: toUser._id,
            status: 'pending',
            type: 'outgoing'
        });
        
        await newFriendRequest.save();

     /*    existingUser.friendRequests.push(newFriendRequest._id);
        toUser.friendRequests.push(newFriendRequest._id);
        await existingUser.save();
        await toUser.save();
         */


         return  JSON.parse(JSON.stringify(newFriendRequest)); 


    }  

 

  


    
}

export default FriendRequestService;