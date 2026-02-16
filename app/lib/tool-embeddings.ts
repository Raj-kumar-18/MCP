import { GoogleGenerativeAI } from "@google/generative-ai";
import { ToolDefinition } from "./tools";

export async function extractToolParamsWithGemini(
  geminiClient: GoogleGenerativeAI,
  tool: ToolDefinition,
  query: string
) {
  const model = geminiClient.getGenerativeModel({
    model: "models/gemini-2.5-flash",
    systemInstruction: `
You are a helpful AI assistant.

Your task: Extract all required parameters for the tool "${tool.name}" 
from the user input. Return ONLY a JSON object with all required parameters.

Required parameters: ${tool.input_schema.required.join(", ")}
Properties: ${JSON.stringify(tool.input_schema.properties)}

Do NOT include extra text.
  `,
  });

  const chat = model.startChat();
  const response = await chat.sendMessage(query);

  try {
    return JSON.parse(response.response.text());
  } catch {
    // Fallback empty object if parsing fails
    return {};
  }
}
