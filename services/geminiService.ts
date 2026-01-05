
import { GoogleGenAI, Type } from '@google/genai';
import type { AnalysisResult } from '../types';

const MAX_FRAMES = 16;
// Sử dụng model Gemini 3 Pro Preview - model mạnh nhất để xử lý tiếng Việt và tư duy điện ảnh
const MODEL_NAME = 'gemini-3-pro-preview';

const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error("Không thể đọc blob dưới dạng base64."));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

const extractFramesFromVideo = (
    videoFile: File,
    onProgress: (message: string) => void
): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        const videoUrl = URL.createObjectURL(videoFile);
        video.src = videoUrl;

        const frames: string[] = [];
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        if (!context) {
            URL.revokeObjectURL(videoUrl);
            return reject(new Error('Canvas 2D context not available.'));
        }

        video.onloadedmetadata = async () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const duration = video.duration;
            const interval = duration / MAX_FRAMES;

            for (let i = 0; i < MAX_FRAMES; i++) {
                const currentTime = i * interval;
                onProgress(`Đang trích xuất cảnh quay ${i + 1}/${MAX_FRAMES}...`);
                
                video.currentTime = currentTime;
                
                await new Promise<void>(resolveSeek => {
                    video.onseeked = () => resolveSeek();
                });

                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const blob = await new Promise<Blob | null>(resolveCanvas => canvas.toBlob(resolveCanvas, 'image/jpeg', 0.85));

                if (blob) {
                    const base64Frame = await blobToBase64(blob);
                    frames.push(base64Frame);
                }
            }
            URL.revokeObjectURL(videoUrl);
            resolve(frames);
        };
        
        video.onerror = () => {
             URL.revokeObjectURL(videoUrl);
             reject(new Error('Lỗi khi tải video.'));
        };
    });
};

export const analyzeVideo = async (
  videoFile: File,
  onProgress: (message: string) => void
): Promise<AnalysisResult> => {
  // Khởi tạo instance mới mỗi lần gọi để đảm bảo sử dụng API key cập nhật nhất
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  onProgress('Đang chuẩn bị dữ liệu hình ảnh...');
  
  let frames: string[];
  try {
    frames = await extractFramesFromVideo(videoFile, onProgress);
  } catch(e) {
    console.error(e);
    throw new Error("Không thể trích xuất khung hình. Video có thể không đúng định dạng.");
  }

  onProgress('Hệ thống AI đang thực hiện phân tích điện ảnh chuyên sâu...');

  const prompt = `Bạn là một Đạo diễn và Chuyên gia Phân tích Điện ảnh cao cấp. Hãy thực hiện một cuộc "giải phẫu" video này một cách CHI TIẾT và CHUYÊN NGHIỆP nhất có thể.

YÊU CẦU NỘI DUNG:
1. "script": Viết lại kịch bản chi tiết bao gồm bối cảnh (Slugline), hành động nhân vật (Action), diễn biến tâm lý và lời thoại. Sử dụng tiếng Việt chuẩn văn học điện ảnh.
2. "techniques": Phân tích sâu sắc về Camera (góc máy, ống kính), Lighting (hướng sáng, nhiệt độ màu), Composition và Color Grading.
3. "plan": Các bước cụ thể để tái hiện video này (Pre, Production, Post).
4. "storyboard": Phân rã video thành danh sách các SHOT. Mỗi shot là một đối tượng chứa:
   - "shot": Số thứ tự cảnh quay (ví dụ: SHOT 1).
   - "description": Mô tả hành động, bối cảnh chi tiết bằng tiếng Việt.
   - "prompt": Một AI Prompt hoàn chỉnh bằng tiếng Anh để dùng tạo ảnh minh họa (bao gồm lighting, mood, camera gear).

ĐỊNH DẠNG: Trả về JSON tiếng Việt. Đảm bảo mã hóa UTF-8 chuẩn.`;

  const imageParts = frames.map(frame => ({
    inlineData: {
      data: frame,
      mimeType: 'image/jpeg',
    },
  }));

  const schema = {
      type: Type.OBJECT,
      properties: {
        script: { type: Type.STRING },
        techniques: { type: Type.STRING },
        plan: { type: Type.STRING },
        storyboard: { 
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              shot: { type: Type.STRING },
              description: { type: Type.STRING },
              prompt: { type: Type.STRING }
            },
            required: ['shot', 'description', 'prompt']
          }
        }
      },
      required: ['script', 'techniques', 'plan', 'storyboard']
  };

  try {
    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts: [{ text: prompt }, ...imageParts] },
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            // Sử dụng ngân sách suy luận lớn nhất để đảm bảo tính logic và ngôn ngữ chuẩn xác
            thinkingConfig: { thinkingBudget: 32768 }
        }
    });
    
    onProgress('Hoàn tất phân tích hệ thống...');
    return JSON.parse(response.text.trim());

  } catch (e: unknown) {
      console.error(e);
      throw new Error("Hệ thống AI bận hoặc gặp lỗi khi xử lý. Vui lòng thử lại sau vài giây.");
  }
};
