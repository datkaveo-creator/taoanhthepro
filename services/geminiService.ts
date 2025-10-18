import { GoogleGenAI, Modality } from "@google/genai";
import { IdPhotoOptions } from '../types';
import { VIETNAMESE_TO_ENGLISH_MAP } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const buildPrompt = (options: IdPhotoOptions, hasReferenceImage: boolean): string => {
  const gender = VIETNAMESE_TO_ENGLISH_MAP[options.gender] || 'person';
  const expression = VIETNAMESE_TO_ENGLISH_MAP[options.expression] || 'a neutral expression';
  const hairstyle = VIETNAMESE_TO_ENGLISH_MAP[options.hairstyle] || 'a neat hairstyle';
  const background = VIETNAMESE_TO_ENGLISH_MAP[options.background] || 'a solid background';
  const accessory = VIETNAMESE_TO_ENGLISH_MAP[options.accessory] || 'keep original accessories';
  
  const [width, height] = options.printSize.split('x').map(Number);
  const aspectRatio = `${width}:${height}`;

  let attireInstruction: string;
  if (options.attire === 'Áo như ảnh gốc') {
    attireInstruction = "Keep the subject's original clothing. Only make minor adjustments for a more professional look if necessary, without changing the type of clothing.";
  } else if (hasReferenceImage) {
    attireInstruction = "Change the subject's clothing to match the attire shown in the second image provided (the reference image). Ensure it looks natural and professional on the person from the first image.";
  } else {
    attireInstruction = `Change the subject's clothing to ${VIETNAMESE_TO_ENGLISH_MAP[options.attire] || 'professional attire'}. Ensure it looks natural and professional.`;
  }

  let accessoryInstruction: string;
  if (options.accessory === 'Như ảnh gốc') {
      accessoryInstruction = "Strictly keep the subject's original accessories. Do not add or remove anything. For example, if the original photo has glasses, the final photo MUST also have glasses.";
  } else {
      accessoryInstruction = `Modify accessories as follows: ${accessory}. For example, if instructed to remove glasses, you must remove them. Any added accessories should be subtle and professional.`;
  }

  return `
[TASK_TYPE: TECHNICAL_IMAGE_TRANSFORMATION]
[OUTPUT_MODE: IMAGE_ONLY]
[ERROR_CONDITION: DO_NOT_PRODUCE_AESTHETIC_PORTRAIT]
[PRIMARY_GOAL: ADHERE_TO_GEOMETRIC_SPECIFICATION_BELOW]

--- START SPECIFICATION ---

[CANVAS_ASPECT_RATIO]: ${aspectRatio}
[CANVAS_PADDING]: 0px
[CANVAS_BORDER]: 0px
[CANVAS_FILL]: 100%_CONTENT

[SUBJECT_FRAMING]: HEAD_AND_SHOULDERS_ONLY
[SUBJECT_POSE]: FACE_FORWARD
[SUBJECT_GAZE]: DIRECTLY_AT_CAMERA
[SUBJECT_SHOULDERS]: LEVEL_AND_HORIZONTAL

[GEOMETRIC_RULE_1_HEAD_SIZE]: The subject's head (from chin bottom to hair top) MUST fill exactly 70% to 80% of the total CANVAS_HEIGHT.
[GEOMETRIC_RULE_2_CROP_POINT]: The bottom edge of the canvas MUST intersect the subject at the collarbone. No part of the body below the collarbone is allowed.
[GEOMETRIC_RULE_3_CENTERING]: The subject's face MUST be perfectly centered horizontally in the canvas.

[IGNORE_COMMAND]: Ignore the original image's composition, framing, and subject pose.
[RECONSTRUCT_COMMAND]: Reconstruct the subject's pose and framing to match this specification exactly.

--- END SPECIFICATION ---

--- START MODIFICATIONS ---

[MAINTAIN_IDENTITY]: The subject's core facial identity must be preserved from the source image.
[APPLY_GENDER]: ${gender}
[APPLY_EXPRESSION]: ${expression}
[APPLY_ATTIRE]: ${attireInstruction}
[APPLY_ACCESSORIES]: ${accessoryInstruction}
[APPLY_HAIRSTYLE]: ${hairstyle}
[APPLY_BACKGROUND]: Replace the entire background with a ${background} color.

--- END MODIFICATIONS ---

[FINAL_INSTRUCTION]: The final output MUST be a single image file that is a perfect, pixel-for-pixel realization of the specification. The geometric rules are absolute and have higher priority than the modification instructions. Adherence to the geometric blueprint is mandatory. Do not output text.
  `;
};


export const generateIdPhoto = async (
  base64ImageData: string,
  mimeType: string,
  options: IdPhotoOptions,
  referenceImage?: { base64: string; type: string } | null
): Promise<string | null> => {
  try {
    const prompt = buildPrompt(options, !!referenceImage);
    
    // FIX: Construct the parts array in a single expression to allow TypeScript
    // to correctly infer the union type for the array elements, which can contain
    // both image data and text prompts. This resolves the type error.
    const parts = [
      {
        inlineData: {
          data: base64ImageData,
          mimeType: mimeType,
        },
      },
      ...(referenceImage
        ? [
            {
              inlineData: {
                data: referenceImage.base64,
                mimeType: referenceImage.type,
              },
            },
          ]
        : []),
      { text: prompt },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    if (response.candidates && response.candidates[0] && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return part.inlineData.data; // Return the base64 string of the generated image
        }
      }
    }
    
    console.warn("No image part found in the Gemini response.", response);
    return null;
    
  } catch (error) {
    console.error("Error generating ID photo with Gemini API:", error);
    throw new Error("Failed to generate image. Please check the console for details.");
  }
};