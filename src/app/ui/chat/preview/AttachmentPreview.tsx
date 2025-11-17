import React from 'react'

export default function AttachmentPreview({attachments,removeAttachment}) {


    if(!attachments.length) return 

  return (
   
          <div className="flex flex-wrap gap-2 mt-2">
            {attachments.map((file:any, i:string) => (
              <div
                key={i}
                className="relative bg-gray-100 p-2 rounded-lg border flex flex-col items-center text-xs"
              >
                {file.type.startsWith("image") && (
                  <img src={URL.createObjectURL(file)} alt="preview" className="w-16 h-16 object-cover rounded" />
                )}
                <span className="truncate max-w-[80px]">{file.name}</span>
                <button
                  onClick={() => removeAttachment(i)}
                  className="absolute top-1 right-1 text-red-500 text-xs"
                >
                  ✖
                </button>
              </div>
            ))}
          </div>
        
  )
}
