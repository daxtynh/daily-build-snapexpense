import OpenAI from "openai";
import { ReceiptExtraction, CATEGORIES } from "./types";

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export async function extractReceiptData(
  imageBase64: string
): Promise<ReceiptExtraction> {
  const openai = getOpenAIClient();

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a receipt data extraction assistant. Extract the following information from receipt images:
- merchant: The business name
- amount: The total amount (number only, no currency symbols)
- date: The date in YYYY-MM-DD format
- category: One of: ${CATEGORIES.join(", ")}
- description: Brief description of what was purchased

Respond ONLY with valid JSON in this exact format:
{"merchant": "string", "amount": number, "date": "YYYY-MM-DD", "category": "string", "description": "string"}

If you can't extract a field, use reasonable defaults:
- merchant: "Unknown Merchant"
- amount: 0
- date: today's date
- category: "Other"
- description: "Expense"`,
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: imageBase64.startsWith("data:")
                ? imageBase64
                : `data:image/jpeg;base64,${imageBase64}`,
            },
          },
          {
            type: "text",
            text: "Extract the receipt data from this image.",
          },
        ],
      },
    ],
    max_tokens: 500,
  });

  const content = response.choices[0]?.message?.content || "";

  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      merchant: parsed.merchant || "Unknown Merchant",
      amount: parseFloat(parsed.amount) || 0,
      date: parsed.date || new Date().toISOString().split("T")[0],
      category: CATEGORIES.includes(parsed.category) ? parsed.category : "Other",
      description: parsed.description || "Expense",
    };
  } catch {
    console.error("Failed to parse OpenAI response:", content);
    return {
      merchant: "Unknown Merchant",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      category: "Other",
      description: "Expense",
    };
  }
}
