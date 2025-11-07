
import { th } from 'zod/locales'
import User from '../../lib/database/schemas/user'
import { User as UserDef } from '../types/users'
import bcrypt from 'bcrypt'
import { UserServiceInterface } from '../types/users'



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
    

    async login():Promise<UserDef> {
        // Lógica de inicio de sesión
        
        const user = await  User.findOne({ email: this.email });
        
        if(!user) throw new Error('credentials: User not found');

  
        const passString  = typeof this.password  === "string" ? this.password : "" 


        const comparePassword= await bcrypt.compare(passString,user.password)
        
        console.log(user)
        console.log(comparePassword,this.password,user.password,passString)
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