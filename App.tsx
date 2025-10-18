import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { OptionSelector } from './components/OptionSelector';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ResultModal } from './components/ResultModal';
import { generateIdPhoto } from './services/geminiService';
import { IdPhotoOptions } from './types';
import {
  GENDER_OPTIONS,
  EXPRESSION_OPTIONS,
  ATTIRE_OPTIONS,
  ACCESSORY_OPTIONS,
  HAIRSTYLE_OPTIONS,
  BACKGROUND_OPTIONS,
  PRINT_SIZE_OPTIONS,
  REFERENCE_ATTIRE_OPTION,
} from './constants';

const getRotatedImage = (
  image: { base64: string; type: string },
  rotation: number
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = `data:${image.type};base64,${image.base64}`;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Could not get canvas context'));
      }

      const rads = (rotation * Math.PI) / 180;
      const isSideways = rotation === 90 || rotation === 270;

      canvas.width = isSideways ? img.height : img.width;
      canvas.height = isSideways ? img.width : img.height;

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rads);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      // Return base64 data without the 'data:...' prefix
      resolve(canvas.toDataURL(image.type).split(',')[1]);
    };
    img.onerror = (error) => reject(error);
  });
};


const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<{ file: File; base64: string; type: string } | null>(null);
  const [referenceImage, setReferenceImage] = useState<{ file: File; base64: string; type: string } | null>(null);
  const [referenceImageRotation, setReferenceImageRotation] = useState(0);
  const [options, setOptions] = useState<IdPhotoOptions>({
    gender: 'Nữ',
    expression: 'Nghiêm túc',
    attire: 'Áo như ảnh gốc',
    accessory: 'Như ảnh gốc',
    hairstyle: 'Gọn gàng',
    background: 'Xanh dương',
    printSize: '3x4',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOptionChange = (category: keyof IdPhotoOptions, value: string) => {
    setOptions((prev) => ({ ...prev, [category]: value }));
  };

  const handleImageUpload = (file: File, base64: string, type: string) => {
    setUploadedImage({ file, base64, type });
  };

  const handleReferenceImageUpload = (file: File, base64: string, type: string) => {
    setReferenceImage({ file, base64, type });
    setReferenceImageRotation(0); // Reset rotation on new upload
  };
  
  const handleRotateReferenceImage = (direction: 'left' | 'right') => {
    setReferenceImageRotation(prev => {
      const newRotation = direction === 'left' ? prev - 90 : prev + 90;
      return (newRotation + 360) % 360; // Keep it within 0-359 range
    });
  };

  const handleSubmit = useCallback(async () => {
    if (!uploadedImage) {
      setError('Vui lòng tải ảnh lên trước.');
      return;
    }
    if (options.attire === REFERENCE_ATTIRE_OPTION && !referenceImage) {
        setError('Vui lòng tải ảnh trang phục tham chiếu.');
        return;
    }


    setIsLoading(true);
    setError(null);
    setResultImage(null);

    try {
      let finalReferenceImage = referenceImage;
      if (referenceImage && referenceImageRotation !== 0) {
        const rotatedBase64 = await getRotatedImage(referenceImage, referenceImageRotation);
        finalReferenceImage = { ...referenceImage, base64: rotatedBase64 };
      }

      const generatedImageBase64 = await generateIdPhoto(
        uploadedImage.base64,
        uploadedImage.type,
        options,
        finalReferenceImage
      );
      if (generatedImageBase64) {
        setResultImage(`data:image/png;base64,${generatedImageBase64}`);
        setIsModalOpen(true);
      } else {
        setError('Không thể tạo ảnh. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImage, options, referenceImage, referenceImageRotation]);
  
  const isSubmitDisabled = isLoading || !uploadedImage || (options.attire === REFERENCE_ATTIRE_OPTION && !referenceImage);

  return (
    <div className="bg-gray-900 min-h-screen text-gray-200 font-sans p-4 sm:p-8 flex flex-col items-center">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold flex items-center justify-center gap-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
          </svg>
          TẠO ẢNH THẺ THẦY HỒ TẤN ĐẠT
        </h1>
        <p className="text-gray-400 mt-4">Tạo ảnh thẻ chuyên nghiệp từ bất kỳ bức ảnh nào.</p>
      </header>
      
      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="flex flex-col">
          <h2 className="text-xl font-semibold mb-4 text-white">
            Tải ảnh của bạn
          </h2>

          {uploadedImage ? (
             <div className="relative w-full min-h-[400px] bg-gray-800/50 rounded-lg flex items-center justify-center p-4">
              <img
                src={`data:${uploadedImage.type};base64,${uploadedImage.base64}`}
                alt="Uploaded Preview"
                className="max-w-full max-h-[350px] object-contain rounded-lg"
              />
              <button
                onClick={() => setUploadedImage(null)}
                className="absolute top-3 right-3 bg-gray-900/50 text-white rounded-full p-2 hover:bg-gray-700/70 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                aria-label="Xóa ảnh"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <ImageUploader onImageUpload={handleImageUpload} />
            </div>
          )}
        </div>

        <div className="flex flex-col bg-gray-800/50 p-6 rounded-2xl">
          <h2 className="text-xl font-semibold mb-6 text-white">Tùy chỉnh ảnh thẻ của bạn</h2>
          <div className="space-y-6 overflow-y-auto pr-2">
            
            <OptionSelector
              title="Giới tính"
              options={GENDER_OPTIONS}
              selectedValue={options.gender}
              onSelect={(value) => handleOptionChange('gender', value)}
            />

            <OptionSelector
              title="Biểu cảm"
              options={EXPRESSION_OPTIONS}
              selectedValue={options.expression}
              onSelect={(value) => handleOptionChange('expression', value)}
            />

            <div>
              <OptionSelector
                title="Trang phục"
                options={ATTIRE_OPTIONS}
                selectedValue={options.attire}
                onSelect={(value) => handleOptionChange('attire', value)}
              />
              {options.attire === REFERENCE_ATTIRE_OPTION && (
                <div className="mt-4 p-4 bg-gray-700/50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">Tải ảnh trang phục tham chiếu</h3>
                  {!referenceImage ? (
                    <>
                      <ImageUploader onImageUpload={handleReferenceImageUpload} size="small" />
                      <p className="text-yellow-400 text-xs mt-2 text-center">Tải lên ảnh có trang phục bạn muốn mặc.</p>
                    </>
                  ) : (
                    <div className="mt-2 text-center">
                      <div className="relative w-full max-w-[150px] mx-auto aspect-square bg-gray-800 rounded-md overflow-hidden flex items-center justify-center">
                        <img
                          src={`data:${referenceImage.type};base64,${referenceImage.base64}`}
                          alt="Reference Preview"
                          className="max-w-full max-h-full object-contain transition-transform duration-300 ease-in-out"
                          style={{ transform: `rotate(${referenceImageRotation}deg)` }}
                        />
                      </div>
                      <div className="flex justify-center items-center gap-4 mt-3">
                        <button
                          onClick={() => handleRotateReferenceImage('left')}
                          className="p-2 bg-gray-600 rounded-full hover:bg-gray-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-white"
                          aria-label="Rotate left"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.5 8C9.85 8 7.45 8.99 5.6 10.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C22.18 11.5 17.84 8 12.5 8z"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleRotateReferenceImage('right')}
                          className="p-2 bg-gray-600 rounded-full hover:bg-gray-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-white"
                          aria-label="Rotate right"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" style={{ transform: 'scaleX(-1)' }} viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.5 8C9.85 8 7.45 8.99 5.6 10.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C22.18 11.5 17.84 8 12.5 8z"/>
                          </svg>
                        </button>
                         <button 
                            onClick={() => { setReferenceImage(null); setReferenceImageRotation(0); }}
                            className="text-xs text-gray-400 hover:text-white hover:underline"
                            aria-label="Change reference image"
                         >
                            Đổi ảnh
                          </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <OptionSelector
              title="Phụ kiện"
              options={ACCESSORY_OPTIONS}
              selectedValue={options.accessory}
              onSelect={(value) => handleOptionChange('accessory', value)}
            />

            <OptionSelector
              title="Kiểu tóc"
              options={HAIRSTYLE_OPTIONS}
              selectedValue={options.hairstyle}
              onSelect={(value) => handleOptionChange('hairstyle', value)}
            />

            <OptionSelector
              title="Nền"
              options={BACKGROUND_OPTIONS}
              selectedValue={options.background}
              onSelect={(value) => handleOptionChange('background', value)}
            />

            <OptionSelector
              title="Kích thước in (cm)"
              options={PRINT_SIZE_OPTIONS}
              selectedValue={options.printSize}
              onSelect={(value) => handleOptionChange('printSize', value)}
            />

          </div>
          <button
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className="w-full mt-8 bg-gray-200 text-gray-900 font-bold py-3 px-4 rounded-lg hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-white disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            {isLoading ? <LoadingSpinner /> : 'Tạo ảnh'}
          </button>
          {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
        </div>
      </main>

      {resultImage && uploadedImage && (
        <ResultModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          originalImage={`data:${uploadedImage.type};base64,${uploadedImage.base64}`}
          generatedImage={resultImage}
        />
      )}
      
      {resultImage && (
        <button
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-8 right-8 bg-white text-gray-900 rounded-full p-4 shadow-lg hover:bg-gray-200 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-white"
          aria-label="Show result"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM11.25 16.51l-3.06-3.06 1.06-1.06 2 2 4.44-4.44 1.06 1.06z"/>
          </svg>
        </button>
      )}
    </div>
  );
};

export default App;
