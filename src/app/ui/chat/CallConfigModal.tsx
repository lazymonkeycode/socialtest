import React from 'react'

export default function CallConfigModal({callPopupOpen,callOptions,toggleOption,setCallPopupOpen}) {

    if(!callPopupOpen) return 
  return (
    
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-lg p-6 w-80 max-w-full">
                <h2 className="text-lg font-semibold mb-4">Start a Call</h2>
                <form className="flex flex-col gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={callOptions.video}
                      onChange={() => toggleOption("video")}
                    />
                    Enable Video
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={callOptions.audio}
                      onChange={() => toggleOption("audio")}
                    />
                    Enable Audio
                  </label>
    
                  <div className="flex justify-end gap-2 mt-6">
                    <button
                      type="button"
                      onClick={() => setCallPopupOpen(false)}
                      className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      onClick={(e) => {
                        e.preventDefault();
                        alert(`Starting call with Video: ${callOptions.video}, Audio: ${callOptions.audio}`);
                        setCallPopupOpen(false);
                      }}
                      className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                    >
                      Start Call
                    </button>
                  </div>
                </form>
              </div>
            </div>
          
  )
}
