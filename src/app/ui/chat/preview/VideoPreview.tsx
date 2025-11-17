import React from "react";

export default function VideoPreview({
  audioPreviewURL,
  videoPreviewURL,
  cancelPreview,
}: {
  audioPreviewURL: string | null;
  videoPreviewURL: string | null;
  cancelPreview: () => void;
}) {
  if (!videoPreviewURL && !audioPreviewURL) return;

  return (
    <div className="self-end bg-gray-100 border border-amber-50 rounded-lg p-2 max-w-[80%] ml-auto text-sm">
      {videoPreviewURL && (
        <video controls src={videoPreviewURL} className="rounded-lg w-full" />
      )}
      {audioPreviewURL && (
        <audio controls src={audioPreviewURL} className="w-full" />
      )}
      <div className="flex justify-end mt-1">
        <button
          onClick={cancelPreview}
          className="text-xs text-red-500 hover:underline"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
