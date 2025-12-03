
import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateScriptOutline = async (topic: string, context: string) => {
  const ai = getClient();
  if (!ai) return "API Key missing. Please configure process.env.API_KEY.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Bạn là một Đạo diễn kiêm Content Creator chuyên nghiệp. Hãy viết kịch bản video ngắn (TikTok/Reels) cho chủ đề: "${topic}".
      
      Thông tin ngữ cảnh (Context/Nỗi đau/Mong muốn): ${context}

      Hãy trả về kết quả dưới dạng JSON khớp với cấu trúc sau để tôi import vào phần mềm quản lý:
      
      1. strategy: { targetAudience, bigIdea, moodTone, duration }
      2. scenes: Mảng các cảnh quay. Mỗi cảnh gồm: 
         - type (HOOK/INTRO/BODY/CTA)
         - visual (chi tiết góc máy, hành động)
         - sfx (Tiếng động, hiệu ứng âm thanh cụ thể)
         - music (Mood nhạc nền, tên bài hát đề xuất)
         - dialogue (lời thoại chi tiết)
         - textOverlay (chữ hiện trên hình)
         - time (ước lượng VD: 00:05)
         - notes (ghi chú thêm)
      3. logistics: { props (đạo cụ cần thiết), wardrobe (trang phục), locations (bối cảnh) }

      Lưu ý: 
      - Phần 'visual' cần mô tả kỹ thuật quay (Close-up, Dolly in, Top-shot...).
      - Tách biệt rõ ràng 'sfx' và 'music'.
      - Nội dung phải thu hút, giữ chân người xem trong 3 giây đầu.
      `,
      config: {
        responseMimeType: "application/json",
      }
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating script:", error);
    throw error;
  }
};

export const analyzeTrend = async (ideaList: string[]) => {
    const ai = getClient();
    if (!ai) return "API Key missing.";
  
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Dựa trên danh sách các chủ đề sau, hãy phân tích xu hướng nội dung và đề xuất 3 hướng khai thác mới: ${ideaList.join(", ")}`,
      });
      return response.text;
    } catch (error) {
      console.error("Error analyzing trends:", error);
      return "Không thể phân tích xu hướng lúc này.";
    }
};

export const generateStoryboardImage = async (visualDescription: string) => {
  const ai = getClient();
  if (!ai) throw new Error("API Key missing");

  try {
    // Using gemini-2.5-flash-image (Nano Banana) for image generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Cinematic storyboard sketch, black and white line art, professional drawing style. Scene description: ${visualDescription}`,
          },
        ],
      },
      config: {
         imageConfig: {
            aspectRatio: "9:16", // Optimized for TikTok vertical format
         }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating storyboard image:", error);
    throw error;
  }
};
