

import { User as UserDef } from '../types/users'
import bcrypt from 'bcrypt'
import { UserServiceInterface } from '../types/users'
import Notification from '@/lib/database/schemas/notification'
import FriendRequest from '@/lib/database/schemas/friendRequest'

import User from '../../lib/database/schemas/user'

class UserService implements UserServiceInterface {
    _id: string | undefined
    username: string | undefined
    email: string  | undefined
    password: string | undefined
    role: string | undefined

    constructor({ _id,username,email,password,role}: UserDef) {
        this.username = username
        this.email = email
        this.password = password
        this.role = role
        this._id=_id
    }
    

     async getUserRooms() {
            
            
             const rooms = await User.findById(this._id)
             .populate({path:"rooms",options:{
                limit:20,
                   
             }}).lean()
             

            return  JSON.parse(JSON.stringify(rooms)); 
    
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

        existingUser.friendRequests.push(newFriendRequest._id);
        toUser.friendRequests.push(newFriendRequest._id);
        await existingUser.save();
        await toUser.save();
         

         const notification = new Notification({
                title:`you got a new friend request `,
                body:`${existingUser.username} sent you a friend request `,
                type:"follow",
                link:`/user/${existingUser.username}`,
                
            })
            await notification.save()

         return  JSON.parse(JSON.stringify({
            friendRequest:newFriendRequest,
            notificationId:notification._id
        })); 


    }
    


     async getConnectedFriends():Promise<UserDef[]> {
        // Lógica de registro de usuario
       
        
        const friends  = await User.findById(this._id)
        .populate({path:'friends',select:'_id username avatar online isConnected' ,match:{isConnected:true}} );
        


        
        if (!friends) {
            throw new Error('this user doenst exists ');
        }


         return  JSON.parse(JSON.stringify(friends.friends )); 


    }  

      async getDisconnectedFriends():Promise<UserDef[]> {
        // Lógica de registro de usuario
       
        
        const friends  = await User.findById(this._id ).select("_id username avatar isConnected")
        .populate({path:'friends',select:'_id username avatar online isConnected' ,match:{isConnected:false}} );
        
       // console.log(friends,"no conectados")

        
        if (!friends) {
            throw new Error('this user doenst exists ');
        }


         return  JSON.parse(JSON.stringify(friends )); 


    }  

    
    async isFollower(targetId:string):Promise<boolean> {
        // Lógica de registro de usuario
       
        
       const user = await User.findOne({_id:this._id})

         return  user 


    }  


    async getFriendRequests():Promise<{outgoing:any[],incoming:any[]}> {
        // Lógica de registro de usuario
       
        
        const outgoing = await FriendRequest.find({ from: this._id }).populate('to from');
        const incoming = await FriendRequest.find({ to: this._id }).populate('to from');
        
        if (!outgoing || !incoming) {
            throw new Error('this user doenst exists ');
        }


         return  JSON.parse(JSON.stringify({ outgoing, incoming })); 


    }  

       
    async getUserByFilter(filter:any):Promise<UserDef> {
        // Lógica de registro de usuario
       
        
        const existingUser = await User.findOne(filter );
        
        if (!existingUser) {
            throw new Error('this user doenst exists ');
        }

        
         return  JSON.parse(JSON.stringify(existingUser)); 


    }  

    
    async getUserById(userId:string):Promise<UserDef> {
        // Lógica de registro de usuario
       
        
        const existingUser = await User.findById(this._id );
        
        if (!existingUser) {
            throw new Error('this user doenst exists ');
        }

        
         return  JSON.parse(JSON.stringify(existingUser)); 


    }  
      async getNotifications(page:number|undefined):Promise<any[]> {
        // Lógica de registro de usuario
       
        
        const existingUser = await User.findById(this._id )
        .populate({
            path:"notifications",
            options: { sort: { created_at: -1 }, limit: 5,offset:page ? (page-1)*5 :0 },
        })

        
       // console.log(existingUser,"existing user in get notifications")
        if (!existingUser) {
            throw new Error('User'+this._id+' doesnt exists ');
        }
        console.log(existingUser.notifications,"existingUser.notifications")
        
        if(!existingUser.notifications ) return []

        const notifications = existingUser.notifications
        //const notifications = await Notification.find({ to :this._id}).sort({ createdAt: -1 });
        console.log(notifications,"notifications found")

         return  JSON.parse(JSON.stringify(notifications)); 


    }  
    async getFollowers():Promise<UserDef> {
        // Lógica de registro de usuario
       
        
        const existingUser = await User.findById({ _id: this._id });
        
        if (!existingUser) {
            throw new Error('User'+this._id+' doesnt exists ');
        }
        
         return  JSON.parse(JSON.stringify(existingUser.followers)); 


    }  
    
    
    async followUser(userId:string):Promise<UserDef> {
        // Lógica de registro de usuario
       
        
        const existingUser = await User.findById(this._id );
        
        if (!existingUser) {
            throw new Error('this user doenst exists ');
        }

        
        if(existingUser.followers.includes(userId)){
            console.log("removing follower")
            existingUser.followers = existingUser.followers.filter((followerId:any) => followerId != userId);
        }else{
            console.log("adding follower")
            existingUser.followers.push(userId);
        }

        await existingUser.save();
        
         return  JSON.parse(JSON.stringify(existingUser)); 


    }  


    async login():Promise<UserDef> {
        // Lógica de inicio de sesión
        
        const user = await  User.findOne({ email: this.email });
        
        if(!user) throw new Error('credentials: User not found');

  
        const passString  = typeof this.password  === "string" ? this.password : "" 


        const comparePassword= await bcrypt.compare(passString,user.password)
        
        /* console.log(user)
        console.log(comparePassword,this.password,user.password,passString) */
        if(!comparePassword) throw new Error('credentials: Invalid password');

        

        return {
            _id:user._id.toString(),
            username:user.username,
            email:user.email,
            role:user.role,
            verified:user.isVerified,
            avatar:user.avatar
        };
    }


    async register():Promise<UserDef> {
        // Lógica de registro de usuario
        const existingUser = await User.findOne({ email: this.email });
        if (existingUser) {
            throw new Error('Email already in use');
        }
        const hashedPassword = await bcrypt.hash(this.password ? this.password : "", 10)
           
    
        const newUser = new User({
            username: this.username,
            email: this.email,
            password: hashedPassword,
            role: this.role
        });

        await newUser.save();
        return {
            _id:newUser._id.toString(),
            username:newUser.username,
            email:newUser.email,
            role:newUser.role,
            verified:newUser.isVerified,
            avatar:newUser.avatar
        };
    }   
}

export default UserService