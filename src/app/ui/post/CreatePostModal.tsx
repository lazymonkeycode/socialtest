'use client';

import { useState, useActionState } from 'react';
import { createPost } from '../../actions/posts';

import { useUser } from '../../context/UserContext';
import { useSocket } from '../../context/SocketContext';
import MarkdownEditor from './Markdown';

export default function CreatePostModal() {


  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const userContext = useUser()

  const socketContext = useSocket()
  
 // console.log(userContext?.currentUser)
  //action
  const [state, action, pending] = useActionState(async (prevState: any, formData: FormData) => {

    const res = await createPost(prevState, formData)

    console.log(res)

    if (!res?.errors) {

      // opcional: redirigir
      // window.location.href = '/dashboard'
      //socketContext.socket.current?.emit("new-post",res.data)
    }

    return res
  },
    null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Datos enviados:', formData);
    setIsOpen(false); // cerrar modal al enviar
  };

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



              <input type='hidden' name='author' value={userContext?.currentUser?._id.toString()}  /> 
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Titulo
                </label>
                
                <input
                  name='title'

                  id="title"
                  type="text"
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                  required
                />
                {state?.errors?.title && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.title}</p>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Contenido
                </label>
                <MarkdownEditor></MarkdownEditor>
                <textarea
                  name='body'
                  id="body"
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                  required
                />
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
