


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



interface UserServiceInterface {
   

    login:()=>Promise<UserDef>
    register:()=>Promise<UserDef>
}