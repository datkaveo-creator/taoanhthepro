
import React from 'react';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalImage: string;
  generatedImage: string;
}

export const ResultModal: React.FC<ResultModalProps> = ({ isOpen, onClose, originalImage, generatedImage }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 w-full max-w-4xl max-h-[90vh] mx-4 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Kết quả</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-semibold text-gray-300 mb-2">Ảnh gốc</h3>
            <div className="w-full aspect-w-3 aspect-h-4 bg-gray-700 rounded-lg overflow-hidden">
                <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-semibold text-gray-300 mb-2">Ảnh đã tạo</h3>
             <div className="w-full aspect-w-3 aspect-h-4 bg-gray-700 rounded-lg overflow-hidden">
                <img src={generatedImage} alt="Generated" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
            <a 
                href={generatedImage} 
                download="id_photo.png" 
                className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-500 transition-colors"
            >
                Tải xuống
            </a>
        </div>
      </div>
    </div>
  );
};
