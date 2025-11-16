import React, { SetStateAction } from 'react'
import { useUser } from '@/app/context/UserContext'

export default function ProfileTabsButtons({setActiveTab,activeTab,userData}
    :{setActiveTab:React.Dispatch<React.SetStateAction<string>>,activeTab:string,userData:any}) {
  
  
    const contextUser = useUser();
  
      return (
      <div className="mt-6 border-b border-gray-300 dark:border-gray-700 px-6 w-1/2 m-auto">
            <div className="flex gap-6">
              <button
                className={`pb-2 text-sm md:text-base font-medium ${activeTab === "posts"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                onClick={() => setActiveTab("posts")}
              >
                📰 Publicaciones
              </button>
              <button
                className={`pb-2 text-sm md:text-base font-medium ${activeTab === "activity"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                onClick={() => setActiveTab("activity")}
              >
                ⚡ Actividad
              </button>
             
             {
              contextUser?.currentUser?._id === userData._id && (
               <>
                 <button
              className={`pb-2 text-sm md:text-base font-medium ${
                activeTab === "friends"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
              onClick={() => setActiveTab("friends")}
            >
              👥 Amigos
            </button>

            <button
              className={`pb-2 text-sm md:text-base font-medium ${
                activeTab === "followers"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
              onClick={() => setActiveTab("followers")}
            >
              ⭐ Followers
            </button>

               </>)
             }
            </div>
          </div>
    
  )
}
