'use client';

import { useState, useActionState } from 'react';
import { createPost } from '../../actions/posts';

import { useUser } from '../../context/UserContext';
import { useSocket } from '../../context/SocketContext';
import MarkdownEditor from './Markdown';
import PostEditor from './CreatePostForm';
import { usePostsStore } from '@/app/store/postStore';
import { useUserStore } from '@/app/store/userStore';


export default function CreatePostModal() {


    const [text, setText] = useState<string>("");
  
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const userContext = useUserStore()
  const {setPosts,posts} = usePostsStore()
  const socketContext = useSocket()
  
  const {addPost} = usePostsStore()
 // console.log(userContext?.currentUser)
  //action
  const [state, action, pending] = useActionState(async (prevState: any, formData: FormData) => {

    formData.append('body', text);
    const res = await createPost(prevState, formData)

    console.log(res)

    if (!res?.errors) {

      // opcional: redirigir
      // window.location.href = '/dashboard'
      //socketContext.socket.current?.emit("new-post",res.data)

      addPost(res.data)
      if(socketContext && socketContext?.socket ) {
          
          socketContext?.socket?.current?.emit("new-post",{
            _id:res.data._id,
            author:res.data.author
          })

      } 
      

      setIsOpen(false)
    }

    return res
  },
    null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Datos enviados:', formData);
    setIsOpen(false); // cerrar modal al enviar
  };

  if(!userContext && !userContext?.currentUser) return

  return (
    <div className=" ">
      {/* Botón para abrir el modal */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-white mb-2 rounded hover:bg-blue-700"
      >
        nuevo post
      </button>

      {/* Fondo oscuro del modal */}
      {isOpen && (
        <div

          className={`${!isOpen && "hidden"} fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-50`}

          onClick={() => setIsOpen(false)} // cerrar al hacer clic afuera
        >
          {/* Contenido del modal */}
          <div
            className="relative z-50 w-full max-w-md p-6 bg-white rounded-lg shadow-lg animate-fadeIn"
            onClick={(e) => e.stopPropagation()} // evitar cerrar al hacer clic dentro
          >
            {/* Botón de cierre */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>

            <h2 className="mb-4 text-xl font-semibold text-gray-800">
              Create Post
            </h2>

            <form action={action} className="space-y-4">



              <input type='hidden' name='author' value={userContext.currentUser?._id.toString()}  /> 
          
                
             
              <div>
                
                <PostEditor text={text} setText={setText}></PostEditor>
                
                {state?.errors?.body && (
                  <p className="mt-1 text-sm text-red-600">{state?.errors.body}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
