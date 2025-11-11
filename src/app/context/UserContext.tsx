'use client'


import { createContext,useContext,useState,Dispatch,useEffect } from "react"
import { set } from "zod";
import { JWTPayload } from "jose";
import { User } from "@/app/types/users";
import { getFollowers, getNotifications } from "../actions/users";

type UserContextType = {
    currentUser: User|JWTPayload|null ;
    setUser:(user: User|null ,token:string|null) => void;
    token:string|null,
    posts:any[],
    setPosts:Dispatch<any[]>,
    followers:any[],
    setFollowers:Dispatch<any[]>
    friends:any[],
    setFriends:Dispatch<any[]>
    rooms:any[],
    setRooms:Dispatch<any[]>

};

const UserContext = createContext<UserContextType | null>(null);





export function UserProvider({ children, user,token}: { children: React.ReactNode ; user:User|JWTPayload|null;token:string|null }) {
    const [currentUser, setCurrentUser] = useState<User|JWTPayload|null>(user);
    //const [notifications,setNotifications] =useState<any[]>([]);
    const [tokenString, setToken] = useState<string|null>(token);
    const [posts,setPosts] = useState<any[]>([])
    const [followers,setFollowers] = useState<any[]>([])
    const [friends,setFriends] = useState<any[]>([])
    const [rooms,setRooms] = useState<any[]>([])  

    function setUser(user: User | null, token: string | null) {
        setCurrentUser(user);
        setToken(token);
    }

    useEffect(()=>{
        //setCurrentUser(user)
        async function fetchFollowers(){
            if(!user || !('_id' in user)) return;
            const response = await getFollowers(String(user._id));
            if(response && 'data' in response){
                console.log(response.data,"followers from context")
                const flwrs = response.data as any[];
                setFollowers(flwrs);
            }       
        }
        
        fetchFollowers()
        //
        //fetchNotifications()

        
    },[user])


    return (
        <UserContext.Provider value={{
        currentUser,
        setUser,
        token:tokenString,
        posts,setPosts,
        followers,setFollowers,
        friends,setFriends,
        rooms,setRooms
        } }>

            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}