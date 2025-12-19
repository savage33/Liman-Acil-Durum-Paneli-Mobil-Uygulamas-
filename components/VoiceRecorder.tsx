
import React, { useState, useRef } from 'react';

interface VoiceRecorderProps {
  onRecordingComplete: (audioUrl: string) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        onRecordingComplete(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Mikrofon izni verilmedi.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="mt-2 flex items-center justify-center gap-3">
      {!isRecording ? (
        <button 
          onClick={startRecording}
          className="bg-indigo-600 text-white px-4 py-2 rounded-full flex items-center gap-2 text-sm font-semibold active:scale-95 transition-transform"
        >
          <span>🎙️</span> Ses Kaydı Ekle
        </button>
      ) : (
        <button 
          onClick={stopRecording}
          className="bg-red-600 text-white px-4 py-2 rounded-full flex items-center gap-2 text-sm font-semibold animate-pulse"
        >
          <span>⏹️</span> Kaydı Durdur
        </button>
      )}
    </div>
  );
};
