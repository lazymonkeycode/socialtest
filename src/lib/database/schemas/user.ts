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
    friends:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'User' 
        }
    ],
    followers:[
        {
           type: mongoose.Schema.Types.ObjectId,
            ref: 'User' 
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
    password: String,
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
    if (!this.isModified('password')) return next()
        if(this.password.length > 20){
            next()
        }
    this.password = await bcrypt.hash(this.password, 10)
    next()
})

/*
userSchema.methods.comparePassword = async function (password) {

    return await bcrypt.compare(password, this.password)
} */

export const User = mongoose.models?.User || mongoose.model("User", userSchema);

export default User