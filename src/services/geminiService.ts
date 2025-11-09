import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "../config";

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);

export async function generateDailyQuestion(): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
Generate one fun, creative, and conversational daily question.
Keep it short, less than 20 words.
Only return the question — no numbering, no explanations, no formatting, no greetings.
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Clean extra formatting if any slips through
    return text.replace(/^[0-9.:-]+\s*/, ""); 
  } catch (error) {
    console.error("Error fetching daily question error:", error);
    return "What's one thing that made you smile today?";
  }
}
