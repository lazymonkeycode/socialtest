
import { JWTPayload } from "jose";


export type User = {
    _id?: string;
    email?: string;
    bio?:string;
    username?: string;
    role?: string;
    password?:string;
    verified?: boolean;
    friends:User[]
    notifications:any[]
    
    avatar?:string;
    createdAt?:Date;
    
} & UserStateInfo & BasicInfo;



export type UserStateInfo = {
    isOnline?:boolean
    isConnected?:boolean
    isAdmin?:boolean
    isActive?: boolean
    
    isBanned?: boolean
    isVerified?:boolean
    isEmailVerified?:boolean
    isPhoneVerified?: boolean
    isGoogle?:boolean
    
};



export  type BasicInfo ={
    birthday?:Date
    gender?:string 
    number?: string
    address?: string
    city?:string
    state?:string
    zip?:string
    country?:string
}


export interface UserServiceInterface {
   

    login:()=>Promise<UserDef>
    register:()=>Promise<UserDef>
}


export interface PayloadUser extends JWTPayload {
    _id: string;
    username: string;
    email: string;
    password?:string;
    // otros campos relevantes del usuario
}