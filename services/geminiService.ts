import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("ไม่พบ API Key");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateCatEncouragement = async (subjectName: string, durationMinutes: number, catLevel: number): Promise<string> => {
  const ai = getClient();
  if (!ai) return "เมี๊ยว~ เก่งมาก! (ระบบ AI ไม่ได้เชื่อมต่อ)";

  try {
    // คำสั่ง Prompt สำหรับสร้างข้อความให้กำลังใจจากแมว
    const prompt = `
      You are a virtual pet cat in a study timer app. The user just finished studying "${subjectName}" for ${durationMinutes} minutes.
      The cat is currently Level ${catLevel}.
      
      Please generate a short, cute, and encouraging message in Thai language (max 2 sentences).
      Adopt a persona based on the level:
      - Low level: Cute noises, simple words.
      - Medium level: Friendly, supportive friend.
      - High level: Wise master, proud parent.
      
      End the sentence with a cat sound like "เมี๊ยว" or similar.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-latest',
      contents: prompt,
    });

    return response.text || "เมี๊ยว! เก่งมากๆ เลยนะ!";
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการสร้างข้อความจากแมว:", error);
    return "เมี๊ยว~ สุดยอดไปเลยมนุษย์!";
  }
};