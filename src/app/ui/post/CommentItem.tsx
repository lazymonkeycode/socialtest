import { useState } from "react";
import {
  FiMoreVertical,
  FiEdit,
  FiTrash2,
  FiThumbsUp,
  FiChevronDown,
  FiChevronRight,
} from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";
import ReplyBox from "./ReplyBox";
import { usePostsStore,} from "@/app/store/postStore";
import { addCommentReply, getCommentReplies } from "@/app/actions/posts";
import { useUser } from "@/app/context/UserContext";
import { useSocket } from "@/app/context/SocketContext";
import Post from "@/lib/database/schemas/post";

interface User {
  username: string;
  avatar: string;
}



export interface Comment {
  _id: string;
  user: User;
  body: string;
  createdAt: string;
  replies?: Comment[];
  totalReplies:number
}

export const CommentItem = ({
  c,
  level = 0,
  post
}: {
  c: Comment;
  level?: number;
  post:any
}) => {
  const [totalReplies, setTotalReplies] = useState(c.totalReplies); 
  const [showOptions, setShowOptions] = useState(false);
  const [liked, setLiked] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replies, setReplies] = useState<Comment[]>(c.replies || []);
  const [showReplies, setShowReplies] = useState(false); // 👈 nuevo estado para toggle de respuestas
  
  const userContext = useUser()
  const socketContext = useSocket()

  const {editPost} = usePostsStore();

  const handleReply =async () => {
    if (replyText.trim() === "") return;

    if(!userContext || !userContext?.currentUser ) return 
    try {
      //console.log(postId)
      if(!post._id) return
    const response = await addCommentReply(post._id,c._id.toString(),String(userContext?.currentUser._id),replyText) 

   // if(response || response.error) return 
    const reply  = response.reply

      
      console.log("asdasdasd",response)

    if(!response || !socketContext || !socketContext.socket || !socketContext.socket.current) return 

    if(userContext.currentUser._id !== response.postAuthor){

    
    /*  socketContext?.socket?.current?.emit("new-post-comment",{
        postId,
        userId:userContext.currentUser._id,
        commentId:reply._id
      })

       socketContext?.socket?.current?.emit("post-comment-reply",{
        postId,
        userId:userContext.currentUser._id,
        commentId:c._id,
        replyId:reply._id
      }) */
    }
    console.log(userContext.currentUser._id,post.author._id)
    editPost(post._id,{
      totalComments:post.totalComments+1
    })

    setTotalReplies(totalReplies+1)
     setReplies([reply,...replies]);
    setReplyText("");
    setShowReplyBox(false);
    setShowReplies(true); 
    
  
      
    } catch (error) {
      console.log(error)      
    }

   // Mostrar las respuestas al agregar una nueva
  };

  return (
    <div className={`flex flex-col ${level > 0 ? "ml-10 mt-2" : ""}`}>
      {/* Comentario principal */}
      <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition relative">
        <img
          src={c.user.avatar}
          alt={c.user.username}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div className="flex-1">
          <div className="flex justify-between items-center">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              {c.user.username}
            </p>

            {/* Botón de opciones */}
            <div className="relative">
              <button
                onClick={() => setShowOptions(!showOptions)}
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                <FiMoreVertical size={16} />
              </button>

              {showOptions && (
                <div className="absolute right-0 top-6 w-32 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50">
                  <button className="flex items-center gap-2 px-3 py-2 w-full hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-gray-800 dark:text-gray-100">
                    <FiEdit /> Editar
                  </button>
                  <button className="flex items-center gap-2 px-3 py-2 w-full hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-red-500 dark:text-red-400">
                    <FiTrash2 /> Eliminar
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="text-sm text-gray-700 dark:text-gray-200 mt-1">
            {c.body}
          </p>

          {/* Tiempo y acciones */}
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span>
              {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
            </span>

            <button
              onClick={() => setLiked(!liked)}
              className={`flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition ${
                liked ? "text-blue-600 dark:text-blue-400" : ""
              }`}
            >
              <FiThumbsUp /> Me gusta
            </button>

            <button
              onClick={async () => {setShowReplyBox(!showReplyBox)}}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              Responder
            </button>

            {/* 👇 Nuevo botón para mostrar/ocultar respuestas */}
            {replies.length > 0 && (
              <button
                onClick={async() =>{
                
                //  if(replies.length>0 || showReplies) return 

                try {
                 const fetchReplies = await getCommentReplies(c._id)

                 console.log(fetchReplies)

                // if(!fetchReplies || !Array.isArray(fetchReplies)) return 

                  setReplies(fetchReplies.replies)
                } catch (error) {
                  console.log(error)
                }
                
                setShowReplies(!showReplies)
              }
              }
                className="flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                {showReplies ? <FiChevronDown /> : <FiChevronRight />}
                {totalReplies}{" "}
                {totalReplies === 1 ? "respuesta" : "respuestas"}
              </button>
            )}
          </div>

          {/* Caja para escribir respuesta */}
          {showReplyBox && (
            <ReplyBox 
              avatar={userContext?.currentUser?.avatar}
                setReplyText={setReplyText}
                replyText={replyText}
                setShowReplyBox={setShowReplyBox}
                handleReply={handleReply}
                replies={replies}
                setReplies={setReplies}
            ></ReplyBox> 
          )}
        </div>
      </div>

      {/* Renderizar respuestas (recursivo con toggle) */}
      {showReplies && replies.length > 0 && (
        <div className="mt-1">
          {replies.map((reply) =>reply._id ? (
            
            <CommentItem post={post} key={reply._id} c={reply} level={level + 1} />
          ):(<></>))}
        </div>
      )}
    </div>
  );
};



/* 
const ReplyBox = (
    {setReplyText,replyText,setShowReplyBox,handleReply}
    
)=>{



    return ( <div className="mt-1 flex gap-2 items-start">
              <img
                src="https://i.pravatar.cc/40"
                alt="Tu avatar"
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="flex-1">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Escribe una respuesta..."
                  className="w-full text-sm p-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
                <div className="flex justify-end mt-2 gap-2">
                  <button
                    onClick={() => setShowReplyBox(false)}
                    className="text-sm px-3 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleReply}
                    className="text-sm px-3 py-1 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Responder
                  </button>
                </div>
              </div>
            </div>)
} */

export default CommentItem;
