import React from 'react'
import { updateFriendRequestStatus } from "@/app/actions/friendRequests";
import { useUser } from '@/app/context/UserContext';
import { useSocket } from '@/app/context/SocketContext';





export default function ProfileFriendsReqTab({incomingfriendRequests,setIsFriend}:
    {incomingfriendRequests:any,setIsFriend:React.Dispatch<React.SetStateAction<boolean>>
      }
) {
  
    const contextUser = useUser();
  
  const SocketContext = useSocket()
  
    return (
     <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow text-gray-800 dark:text-gray-200">
            <h2 className="text-lg font-semibold mb-3">Solicitudes de amistad</h2>
            {incomingfriendRequests.length === 0 ? (
              <p className="text-sm text-gray-500">No tienes solicitudes pendientes.</p>
            ) : (
              <ul className="space-y-3">
                {incomingfriendRequests.map((req:any) => (
                  <li key={req?.from._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={req.from.avatar} alt={req.from.username} className="w-10 h-10 rounded-full" />
                      <div>
                        <p className="font-medium">{req.from.username}</p>
                        <p className="text-sm text-gray-500">@{req.username}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async() => {
                          setIsFriend(true);

                            const res = await updateFriendRequestStatus(req?._id,"accepted");
                            console.log("Accepted friend request",res);

                            SocketContext.socket.current?.emit("accept-friend-request",{
                              to:req?.from._id,
                              from:contextUser?.currentUser?._id
                            })

                          /* setFriendRequests((prev) =>
                            prev.filter((r) => r.id !== req.id)
                          ); */
                        }}
                        className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
                      >
                        Aceptar
                      </button>
                      <button
                        onClick={async () =>{

                            await updateFriendRequestStatus(req?.id,"accepted");

                         /*  setFriendRequests((prev) =>
                            prev.filter((r) => r.id !== req.id)
                          ) */
                        }
                        }
                        className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                      >
                        Rechazar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

            )}

          </div>
  )
}
