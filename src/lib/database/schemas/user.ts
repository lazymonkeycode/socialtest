import mongoose from 'mongoose'

import bcrypt from 'bcrypt'
import { string } from 'zod'



const userSchema = new mongoose.Schema({

 
    username:{
        type:String,
        unique:true,
        sparse:true
    },
    role:{
        type:String,
        enum:["admin","user","mod","client","prestador","collector"],
        default:"user"
            },
    avatar:{
        type:String,
        default:"https://i.pravatar.cc/150?img=64"
    },
    email: {
        type:String,
        unique:true,
        sparse:true
    },
    rooms:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Room'
        }
    ],
    FriendRequests:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
   
    friends:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'User' 
        }
    ],
    followersCont: { type: Number, default: 0 },
    followingCont: { type: Number, default: 0 },
    followers:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'User' 
        }
    ],
    following:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    friendRequests:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'FriendRequest'
        }
    ],

    notifications: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Notification'
      }],
    lastReads: [{
        room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
        lastReadAt: { type: Date, default: null },
      }],
    password: { type: String, required: true },
    
    titles:[
        {
            name:String,
            
        }
    ],
    biography:{
        type:string,
        default:"Hola me llamo pepe pecas y tengo "
    },
    isOnline:{
        type:Boolean,
        default:false
    },
isConnected:{
        type:Boolean,
        default:false
    },
    isAdmin:{
        type:Boolean,
        default:false
    },
    isActive: {
        type:Boolean,
        default:false
    },
    isDeleted:{
        type:Boolean,
        default:false
    },
    isBanned: {
        type:Boolean,
        default:false
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    isEmailVerified:{
        type:Boolean,
        default:false
    },
    isPhoneVerified: {
        type:Boolean,
        default:false
    },
    isGoogle: {
        type:Boolean,
        default:false
    },

    
    
    gender: {
        type:String,
        default:"super machote"
    },
    birthday: {
        type:Date,
        
    },
    address: {
        type:String,
        default:"pepepecas 2334"
    },
    number: {
        type:Number,
        
    },
    
    city: {
        type:String,
        default:"bahia blanca "
    },
    state:{
        type:String ,
        default:"Bs As"
    },
    zip: {
        type:String,
        default:2170
    },
    country:{
        type:String,
        default:"Argentina"
    },
    
    isFacebook: Boolean,
    
},
{
   timestamps:true
}
)  


 userSchema.pre('save', async function (next) {

  //  console.log("asdujkhnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndakjsdaksjdhaksjdhaskjdhask")
    if (!this.isModified('password')) return next()
        if(this.password.length > 20){
            return next()
        }

        console.log(this.password,"asdjahasd passswrd hashear")
    const hashedPassword = await bcrypt.hash(this.password, 10)
    this.password = hashedPassword
    return next()
})


userSchema.methods.comparePassword = async function (   password: string): Promise<boolean> {

    return await bcrypt.compare(password, this.password)
} 

export const User = mongoose.models?.User || mongoose.model("User", userSchema);

export default User