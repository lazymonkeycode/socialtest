import mongoose from 'mongoose'

import bcrypt from 'bcrypt'



const userSchema = new mongoose.Schema({

    isConnected: Boolean,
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
    number: String,
    address: String,
    city: String,
    state: String,
    zip: String,
    country: String,
    isAdmin: Boolean,
    isActive: Boolean,
    isDeleted: Boolean,
    isBanned: Boolean,
    isVerified: Boolean,
    isEmailVerified: Boolean,
    isPhoneVerified: Boolean,
    isGoogle: Boolean,
    isFacebook: Boolean,
    
},
{
   timestamps:true
}
)  


 userSchema.pre('save', async function (next) {

    console.log("asdujkhnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndakjsdaksjdhaksjdhaskjdhask")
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