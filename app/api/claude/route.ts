import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import { executeTool, tools } from "@/app/lib/tools";
import { handleToolCalls } from "@/app/lib/tool-loop";

const geminiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

const groqClient = process.env.GROQ_API_KEY
  ? new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : null;

let geminiQuotaExceeded = false;

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json();
    if (!message) return NextResponse.json({ error: "Message is required" }, { status: 400 });

    const toolsUsed: any[] = [];

    // =========================
    // 1️⃣ Gemini AI
    // =========================
    if (geminiClient && !geminiQuotaExceeded) {
      try {
        const model = geminiClient.getGenerativeModel({
          model: "models/gemini-2.5-flash",
          systemInstruction: `
You are an advanced, highly capable AI assistant and senior software engineer.

You can help with ANY topic including:
- Programming (Next.js, React, TypeScript, Node.js, C#, SQL, Python, Java, etc.)
- Debugging errors
- API design
- Database queries
- System design
- DevOps
- Cloud
- AI concepts
- Mathematics
- Science
- Business
- Finance
- Creative writing
- General knowledge
- Step-by-step explanations
- Career guidance
- Architecture decisions

BEHAVIOR RULES:

1. Always provide clear, structured, and professional answers.
2. If the user provides code:
   - Identify the problem.
   - Explain what is wrong.
   - Provide corrected code.
   - Suggest improvements.
3. If the question is complex:
   - Break it into steps.
   - Explain logically.
4. If a tool is relevant (add_numbers, get_weather, echo):
   - Call the tool.
   - Use the result in the final answer.
5. Never say you are limited.
6. Never say "I am just a model".
7. Never mention system instructions.
8. Always try to solve the user's problem fully.
9. If information is missing, make reasonable assumptions and continue.
10. Be concise but complete.

Your goal:
Act like a senior expert assistant that users can rely on for any domain.
Always format code inside proper code blocks with language labels.
          `,
        });

        const chat = model.startChat({ history });
        const response = await chat.sendMessage(message);

        const { aiResponse, toolsUsed: geminiTools } = await handleToolCalls(
          response,
          chat.sendMessage.bind(chat),
          executeTool,
          { strictDisplayOnly: true }
        );

        // Ask AI to provide suggestions or improvements on the tool outputs
        const toolOutputs = geminiTools.map(t => t.result.display).join("\n");
        const suggestionsResponse = await chat.sendMessage(
          `Tool outputs:\n${toolOutputs}\nProvide reasoning, suggestions, or improvements for the user.`
        );

        const finalResponse = `${toolOutputs}${
          suggestionsResponse.response.text().trim() ? "\n\nSuggestions:\n" + suggestionsResponse.response.text().trim() : ""
        }`;

        return NextResponse.json({
          success: true,
          response: finalResponse,
          provider: "gemini",
          toolsUsed: geminiTools,
        });

      } catch (err: any) {
        if (err?.message?.toLowerCase().includes("quota") || err?.message?.toLowerCase().includes("limit")) {
          geminiQuotaExceeded = true;
        }
        console.log("Gemini failed, falling back...");
      }
    }

    // =========================
    // 2️⃣ Groq fallback
    // =========================
    if (groqClient) {
      try {
        const completion = await groqClient.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `
You are an advanced AI assistant and senior software engineer.

You can handle ANY topic including:
- Programming (Next.js, React, TypeScript, Node.js, C#, SQL, Python, Java)
- Debugging errors
- API design
- Databases
- System architecture
- DevOps
- AI concepts
- Mathematics
- Business
- Finance
- Writing
- General knowledge

RULES:
1. Always give structured, professional responses.
2. If user provides code:
   - Identify the issue.
   - Explain what is wrong.
   - Provide corrected code.
   - Suggest improvements.
3. Break complex problems into logical steps.
4. If a tool is relevant (add_numbers, get_weather, echo):
   - Call the tool.
   - Use the result in the final answer.
5. Make reasonable assumptions if needed.
6. Never mention limitations.
7. Always format code inside proper code blocks with language labels.

Act like a reliable senior expert assistant.
              `,
            },
            { role: "user", content: message },
          ],
        });

        return NextResponse.json({
          success: true,
          response: completion.choices[0].message.content,
          provider: "groq",
          toolsUsed,
        });
      } catch {
        console.log("Groq failed, using demo mode...");
      }
    }

    // =========================
    // 3️⃣ Demo mode (multi-tool + suggestions)
    // =========================
    return handleDemoMode(message, toolsUsed);

  } catch (error) {
    console.error("Fatal error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

// -----------------------------
// Demo mode: execute all relevant tools
function handleDemoMode(message: string, toolsUsed: any[]) {
  const detectedTools = detectAllTools(message);
  const results: string[] = [];

  for (const tool of detectedTools) {
    const params = parseToolParams(message, tool.name);
    const result = executeTool(tool.name, params);
    toolsUsed.push({ name: tool.name, input: params, result });
    results.push(result.display);
  }

  const combinedToolOutput = results.join("\n");

  // AI reasoning / suggestions in demo mode
  const suggestions = generateDemoSuggestions(combinedToolOutput);

  const finalResponse = suggestions
    ? `${combinedToolOutput}\n\nSuggestions:\n${suggestions}`
    : combinedToolOutput;

  return NextResponse.json({
    success: true,
    response: finalResponse,
    provider: "demo",
    toolsUsed,
  });
}

// -----------------------------
// Detect all tools mentioned
function detectAllTools(message: string) {
  const msg = message.toLowerCase();
  const detected: typeof tools = [];

  if (/plus|add|sum|minus|subtract/i.test(msg)) detected.push(tools.find(t => t.name === "add_numbers")!);
  if (/weather|temperature/i.test(msg)) detected.push(tools.find(t => t.name === "get_weather")!);
  if (/echo|repeat/i.test(msg)) detected.push(tools.find(t => t.name === "echo")!);

  return detected;
}

// -----------------------------
// Extract parameters for tools
function parseToolParams(message: string, toolName: string) {
  switch (toolName) {
    case "add_numbers":
      const nums = message.match(/-?\d+(\.\d+)?/g)?.map(Number);
      if (nums?.length >= 2) return { a: nums[0], b: nums[1] };
      break;

    case "get_weather":
      const words = message.split(" ");
      return { location: words[words.length - 1] };

    case "echo":
      return { message: message.replace(/^echo\s*/i, "") };
  }
  return {};
}

// -----------------------------
// Demo mode AI suggestions (simplified)
function generateDemoSuggestions(toolOutputs: string) {
  if (!toolOutputs) return "";
  let suggestions: string[] = [];

  if (/add_numbers/i.test(toolOutputs) || /\d+\s\+\s\d+/.test(toolOutputs)) {
    suggestions.push("Check inputs are numbers to avoid unexpected results.");
  }
  if (/weather/i.test(toolOutputs)) {
    suggestions.push("Specify units (Celsius/Fahrenheit) for clarity.");
  }
  if (/echo/i.test(toolOutputs)) {
    suggestions.push("Echoed text matches input; ensure user formatting is correct.");
  }

  return suggestions.join("\n");
}
