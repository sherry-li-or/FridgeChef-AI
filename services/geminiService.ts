import { GoogleGenAI, Type } from "@google/genai";
import { v4 as uuidv4 } from 'uuid';
import { GeneratedRecipe, RecipeResponse } from "../types";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRecipesFromIngredients = async (
  ingredients: string[],
  availableSeasonings: string[],
  portionSize: number = 1,
  otherRequirements: string = ''
): Promise<GeneratedRecipe[]> => {
  if (ingredients.length === 0) return [];

  const ingredientList = ingredients.join(", ");
  const seasoningList = availableSeasonings.length > 0 
    ? availableSeasonings.join(", ") 
    : "基本的油、鹽";

  const prompt = `
    我有一些主要食材：${ingredientList}。
    我廚房裡現有的調味料包含：${seasoningList}。
    用餐人數：${portionSize} 人。
    ${otherRequirements ? `特別需求與風格偏好：${otherRequirements}。` : ''}
    
    請根據這些食材和調味料，建議 3 道適合 ${portionSize} 人享用的繁體中文家常食譜。
    
    規則：
    1. 嚴格根據"${portionSize}人份"來計算食材與調味料的用量，不要浪費。
    2. 盡量優先使用我有的食材。
    3. 如果食材不夠組成完整的一道菜，可以建議"少量"需要額外購買的關鍵食材（請在食材清單中標記為"需購買"）。
    4. 食譜名稱要有創意但直觀。
    5. 請提供詳細的營養成分估算（卡路里、蛋白質、脂肪、碳水化合物、膳食纖維）。
    6. ${otherRequirements ? `請務必優先滿足使用者的特別需求（${otherRequirements}），在食譜風格或烹飪方式上進行調整。` : '風格以家常、美味為主。'}
    
    請務必使用繁體中文 (Traditional Chinese) 回傳 JSON 格式。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是一位經驗豐富的台灣家庭料理大廚，擅長為單身貴族或小家庭設計精準份量的料理。你的食譜步驟清晰，能夠精確控制食材用量避免浪費，語氣溫暖，並且非常重視營養均衡。若使用者有特殊健康需求或風格偏好，你會貼心地客製化食譜。",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "食譜名稱" },
                  description: { type: Type.STRING, description: "簡短的食譜介紹，請提及如何符合使用者的需求" },
                  cookingTime: { type: Type.STRING, description: "預計烹飪時間" },
                  difficulty: { 
                    type: Type.STRING, 
                    enum: ["Easy", "Medium", "Hard"],
                    description: "烹飪難度" 
                  },
                  servings: { type: Type.STRING, description: "份量 (例如: '1人份')" },
                  nutrition: {
                    type: Type.OBJECT,
                    description: "詳細營養成分",
                    properties: {
                      calories: { type: Type.STRING, description: "熱量 (例如: 350 kcal)" },
                      protein: { type: Type.STRING, description: "蛋白質 (例如: 20g)" },
                      fat: { type: Type.STRING, description: "脂肪 (例如: 10g)" },
                      carbs: { type: Type.STRING, description: "碳水化合物 (例如: 45g)" },
                      fiber: { type: Type.STRING, description: "膳食纖維 (例如: 5g)" }
                    },
                    required: ["calories", "protein", "fat", "carbs", "fiber"]
                  },
                  ingredients: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "所需食材清單，務必包含準確的份量單位"
                  },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stepNumber: { type: Type.INTEGER },
                        instruction: { type: Type.STRING }
                      }
                    },
                    description: "烹飪步驟"
                  }
                },
                required: ["title", "description", "cookingTime", "difficulty", "servings", "ingredients", "steps", "nutrition"]
              }
            }
          }
        }
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No data returned from AI");
    }

    const data = JSON.parse(jsonText) as RecipeResponse;
    
    return data.recipes.map(r => ({
      ...r,
      id: uuidv4(),
      calories: r.nutrition?.calories || r.calories
    }));

  } catch (error) {
    console.error("Error generating recipes:", error);
    throw error;
  }
};