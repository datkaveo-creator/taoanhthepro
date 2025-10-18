import React, { useState, useCallback } from 'react';

interface ImageUploaderProps {
  onImageUpload: (file: File, base64: string, type: string) => void;
  size?: 'large' | 'small';
}

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, size = 'large' }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = useCallback(async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const base64 = await toBase64(file);
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        onImageUpload(file, base64, file.type);
      }
    }
  }, [onImageUpload]);

  // Fix: Correct drag event handlers to use React.DragEvent<HTMLLabelElement> for the <label> element.
  const onDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const uploaderHeightClass = size === 'large' ? 'min-h-[400px]' : 'min-h-[150px]';
  const previewHeightClass = size === 'large' ? 'max-h-[350px]' : 'max-h-[130px]';
  const iconSizeClass = size === 'large' ? 'w-10 h-10' : 'w-8 h-8';
  const textSizeClass = size === 'large' ? 'text-lg' : 'text-base';
  const subTextSizeClass = size === 'large' ? 'text-sm' : 'text-xs';


  return (
    <div className="flex-grow flex items-center justify-center w-full">
      <label
        htmlFor={`dropzone-file-${size}`}
        className={`flex flex-col items-center justify-center w-full h-full ${uploaderHeightClass} border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${
          isDragging ? 'border-blue-400 bg-gray-700' : 'border-gray-600 bg-gray-800/50 hover:bg-gray-700/50'
        }`}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        {preview ? (
          <img src={preview} alt="Preview" className={`max-w-full ${previewHeightClass} object-contain rounded-lg`} />
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
            <svg className={`${iconSizeClass} mb-3 text-gray-400`} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
            </svg>
            <p className={`mb-1 ${textSizeClass} text-gray-400`}>
              <span className="font-semibold">Thả ảnh vào đây</span>
            </p>
            <p className={`${subTextSizeClass} text-gray-500`}>hoặc nhấp để tải lên</p>
          </div>
        )}
        <input id={`dropzone-file-${size}`} type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e.target.files)} />
      </label>
    </div>
  );
};
