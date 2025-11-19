"use client"
import { format } from "date-fns";
import { useUser } from "@/app/context/UserContext";
import { useUserStore } from "@/app/store/userStore";
const currentUserId = "1";

const MessageItem = ({ msg }: { msg: any }) => {

  const userContext = useUserStore()

  if(!userContext || !userContext.currentUser ) return 
  
  const isCurrentUser = msg.from._id === userContext?.currentUser._id ;

  function bufferToBlob(file:any) {
  const byteArray = new Uint8Array(file.data.data); // array de bytes
  return new Blob([byteArray], { type: file.contentType });
}
//console.log(msg)
  return (<div

    className={`flex items-start gap-2 max-w-[80%] ${isCurrentUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
  >
    {/* Menú de opciones */}
    {/* <div className="absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => setMenuOpenId(menuOpenId === msg.id ? null : msg.id)}
                className="text-white text-xs bg-blue-600 px-1 rounded"
              >
                ⋮
              </button>
              {menuOpenId === msg.id && (
                <div className="absolute right-0 mt-1 bg-white border rounded shadow text-black text-xs">
                  <button onClick={() => editMessage(msg.id)} className="block px-3 py-1 hover:bg-gray-100 w-full text-left">✏️ Editar</button>
                  <button onClick={() => deleteMessage(msg.id)} className="block px-3 py-1 hover:bg-gray-100 w-full text-left">🗑️ Eliminar</button>
                </div>
              )}
            </div> */}

    <img src={msg?.from.avatar} alt={`${msg?.from.username} avatar`} className="w-8 h-8 rounded-full" />
    <div
      className={`px-3 py-2 rounded-lg text-sm whitespace-pre-wrap ${isCurrentUser ? "bg-blue-600 text-white rounded-br-none" : "bg-white border border-gray-300 rounded-tl-none"
        }`}
    >
      <div className="font-semibold text-xs mb-1">{msg?.from.username}</div>
      {/* Contenido del mensaje */}
      {msg.type === "text" && <p>{msg.body}</p>}
{msg.type === "audio" && (
  <div className="mt-1 rounded-lg bg-gray-100 border border-gray-300 p-2 flex items-center justify-center">
    <audio
      controls
       src={(() => {
       /*  const url = URL.createObjectURL(msg.file)
        if(url) return url */
       // console.log(msg.file.data.data)
      const byteArray = new Uint8Array(msg.file.data.data); 
      const blob = new Blob([byteArray], { type: msg.file.contentType });
      return URL.createObjectURL(blob);
    })()}
      className="w-full min-w-[200px] h-10 bg-white rounded"
      style={{ display: "block" }}
    />
  </div>
)}


      {msg.type === "video" && (
        <video controls 
        
         src={(() => {
       /*  const url = URL.createObjectURL(msg.file)
        if(url) return url */
      const byteArray = new Uint8Array(msg.file.data.data); 
      const blob = new Blob([byteArray], { type: msg.file.contentType });
      return URL.createObjectURL(blob);
    })()}
        className="rounded-lg w-full mt-1" />
      )}
      {msg.type === "image" && (
        <img 
         src={(() => {
        /* const url = URL.createObjectURL(msg.file)
        if(url) return url */
      const byteArray = new Uint8Array(msg.file.data.data); 
      const blob = new Blob([byteArray], { type: msg.file.contentType });
      return URL.createObjectURL(blob);
    })()}
        alt="img" className="rounded-lg mt-1" />
      )}
      <div className="text-[10px] mt-1 text-gray-300 text-right">{format(msg.createdAt, "p")}</div>
    </div>
  </div>)
}



export default MessageItem