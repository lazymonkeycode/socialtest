
import { JWTPayload } from "jose";


export type User = {
    _id?: string;
    email?: string;
    username?: string;
    role?: string;
    password?:string;
    verified?: boolean;
    avatar?:string;
    createdAt?:Date;
};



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