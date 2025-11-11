
import { th } from 'zod/locales'
import Post from '../../lib/database/schemas/post'
import { Post as PostDef } from '../types/post'
import Room from '@/lib/database/schemas/room'

import User from '@/lib/database/schemas/user'
import mongoose,{ ObjectId,Types } from 'mongoose'

type RoomConstructor = {
    _id?: string | undefined
    name?: string | undefined
    type?: string  | undefined
    description?: string  | undefined
    owner ?:string | undefined
    isPrivate?:boolean | undefined
    users?:any[]
}


class RoomService {
    _id: string | undefined
    name: string | undefined
    type: string  | undefined
    description: string  | undefined
    owner :string | undefined
    users:any[] | undefined

    constructor(room:RoomConstructor) {
        
        this._id = room._id || ""
        this.name = room.name
        this.type  =room.type || ""
        this.description = room.description || ""
        this.owner = room.owner || ""
        this.users = room.users || []
    }
    

     async getRoomMessages() {
        
        
         const messages = await Room.findById(this._id).populate("messages").lean()

        return  JSON.parse(JSON.stringify(messages)); 

    }



    async create(){

        
        const ownerExists =  await User.findById(this.owner)

        if(!ownerExists) throw new Error("owner doesnt exists");

        
        const room = new Room({
            name:this.name || `${ownerExists.username }'s Room`,
            description:this.description || "this is a default room description",
            type:"prvaite",
            owner:this.owner,
            
        })

        
        room.users.push(new Types.ObjectId(this.owner))

        if(this.users && this.users.length){

            room.users = [...room.users,...this.users]
        }
        await room.save()


        console.log("room has been added")
        
        return  room
        
    }


    
}

export default RoomService