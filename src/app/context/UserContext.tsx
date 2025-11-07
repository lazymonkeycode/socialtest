'use client'


import { createContext,useContext,useState,Dispatch } from "react"
import { set } from "zod";
import { JWTPayload } from "jose";

type UserContextType = {
    currentUser: User|JWTPayload|null ;
    setUser:(user: User|null ,token:string|null) => void;
    token:string|null
};

const UserContext = createContext<UserContextType | null>(null);



type User = {
    id: string;
    email: string;
    username: string;
    role: string;
    verified?: boolean;

   
};


export function UserProvider({ children, user,token}: { children: React.ReactNode; user:User|JWTPayload|null;token:string|null }) {
    const [currentUser, setCurrentUser] = useState<User|JWTPayload|null>(user);
    const [notifications,setNotifications] =useState<User|JWTPayload|null>(user);
    const [tokenString, setToken] = useState<string|null>(token);


    function  setUser(currentUser: User,token :string) {
        setCurrentUser(currentUser);
        setToken(token)
    }


    return (
        <UserContext.Provider value={{
        currentUser,
        setUser,
        token:tokenString
        } }>

            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}