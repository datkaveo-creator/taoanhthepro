import React, { useRef, useEffect, useState, useCallback } from 'react';
import { LoadingSpinner } from './LoadingSpinner';

// This is to inform TypeScript about the experimental FaceDetector API.
declare global {
  interface Window {
    FaceDetector: any;
  }
}

interface WebcamCaptureProps {
  onCapture: (file: File, base64: string, type: string) => void;
  onCancel: () => void;
}

// Utility to convert a data URL string to a File object
const dataURLtoFile = (dataurl: string, filename: string): File => {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const faceDetector = useRef<any | null>(null);

  const startWebcam = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
        setIsLoading(false);
      }
    } catch (err) {
      console.error("Error accessing webcam:", err);
      if (err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
        setError("Bạn cần cấp quyền truy cập webcam để sử dụng tính năng này.");
      } else {
        setError("Không thể truy cập webcam. Vui lòng kiểm tra thiết bị của bạn.");
      }
      setIsLoading(false);
    }
  }, []);
  
  const stopWebcam = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if ('FaceDetector' in window) {
      try {
        faceDetector.current = new (window as any).FaceDetector({ fastMode: true });
      } catch (e) {
        console.warn("FaceDetector could not be initialized:", e);
        faceDetector.current = null;
      }
    }
    
    startWebcam();

    return () => {
      stopWebcam();
    };
  }, [startWebcam, stopWebcam]);

  const drawOnCanvas = useCallback(() => {
    const animationFrameId = requestAnimationFrame(drawOnCanvas);
    if (!videoRef.current || !canvasRef.current || videoRef.current.paused || videoRef.current.ended) {
        return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Flip the video horizontally for a mirror effect, which is more intuitive for users
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform for subsequent drawing

    // Draw a 4x6 (which is a 2:3 portrait aspect ratio) guide frame
    const frameAspectRatio = 2 / 3;
    let frameHeight = canvas.height * 0.9;
    let frameWidth = frameHeight * frameAspectRatio;
    if (frameWidth > canvas.width * 0.9) {
        frameWidth = canvas.width * 0.9;
        frameHeight = frameWidth / frameAspectRatio;
    }
    const frameX = (canvas.width - frameWidth) / 2;
    const frameY = (canvas.height - frameHeight) / 2;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 4;
    ctx.setLineDash([15, 10]);
    ctx.strokeRect(frameX, frameY, frameWidth, frameHeight);
    ctx.setLineDash([]);
    
    // Face detection logic
    if (faceDetector.current) {
      faceDetector.current.detect(video)
        .then((faces: any[]) => {
          faces.forEach(face => {
            const box = face.boundingBox;
            // Adjust the X coordinate for the horizontal flip to draw the box correctly
            const mirroredX = canvas.width - box.x - box.width;
            ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'; // A nice green color
            ctx.lineWidth = 3;
            ctx.strokeRect(mirroredX, box.y, box.width, box.height);
          });
        }).catch((e: Error) => console.error("Face detection failed:", e));
    }
  }, []);

  useEffect(() => {
    let animationFrameId: number;
    if (stream) {
      const render = () => {
        drawOnCanvas();
        animationFrameId = requestAnimationFrame(render);
      };
      render();
    }
    return () => cancelAnimationFrame(animationFrameId);
  }, [stream, drawOnCanvas]);

  const handleCapture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const captureCanvas = document.createElement('canvas');
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;
    const ctx = captureCanvas.getContext('2d');
    if (!ctx) return;
    
    // Flip the captured image context to match the mirrored preview
    ctx.translate(captureCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);

    const dataUrl = captureCanvas.toDataURL('image/jpeg', 0.95);
    const base64 = dataUrl.split(',')[1];
    const file = dataURLtoFile(dataUrl, `webcam-capture-${Date.now()}.jpg`);
    
    stopWebcam();
    onCapture(file, base64, 'image/jpeg');
  };

  return (
    <div className="relative w-full min-h-[400px] bg-gray-900 rounded-lg flex flex-col items-center justify-center p-4 overflow-hidden">
        <video ref={videoRef} className="absolute top-0 left-0 w-full h-full object-cover hidden" playsInline autoPlay />
        <canvas ref={canvasRef} className="w-full h-full object-contain" />
        
        {isLoading && <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center"><LoadingSpinner /><p className="mt-2 text-gray-400">Đang khởi động webcam...</p></div>}
        {error && (
            <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center text-center p-4">
                <p className="text-red-400 mb-4">{error}</p>
                <button onClick={onCancel} className="bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg">Quay lại</button>
            </div>
        )}
        
        {!isLoading && !error && (
            <div className="absolute bottom-4 left-4 right-4 flex justify-center items-center gap-4 z-10">
                <button
                    onClick={onCancel}
                    className="bg-gray-700/80 text-white font-semibold py-3 px-6 rounded-lg hover:bg-gray-600/80 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="Hủy chụp ảnh"
                >
                    Hủy
                </button>
                <button
                    onClick={handleCapture}
                    disabled={isLoading || !!error}
                    className="bg-blue-600 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-white flex items-center justify-center gap-2"
                    aria-label="Chụp ảnh"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    Chụp ảnh
                </button>
            </div>
        )}
    </div>
  );
};
