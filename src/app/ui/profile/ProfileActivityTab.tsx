import React from 'react'

export default function ProfileActivityTab() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow text-gray-800 dark:text-gray-200">
            <h2 className="text-lg font-semibold mb-3">Actividad reciente</h2>
            <ul className="space-y-2 text-sm">
              <li>💬 Comentó en una publicación hace 2 horas</li>
              <li>❤️ Le gustó una publicación de @maria_dev</li>
              <li>👥 Siguió a @techguy</li>
            </ul>
          </div>
  )
}
