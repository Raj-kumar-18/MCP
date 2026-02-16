import { ToolResult } from "./tools";

/**
 * Adds a natural explanation to tool output
 * Example: "London: 6°C, Rainy" → "The current weather in London is 6°C with rainy conditions."
 */
export function explainToolResult(toolResult: ToolResult, toolName: string, input: any): string {
  switch (toolName) {
    case "get_weather":
      if (toolResult.success && toolResult.data) {
        const { temp, condition } = toolResult.data as { temp: number; condition: string };
        const location = input.location || "the location";
        return `The current weather in ${location} is ${temp}°C with ${condition.toLowerCase()} conditions.`;
      }
      return toolResult.display;

    case "add_numbers":
      if (toolResult.success && toolResult.data) {
        const value = (toolResult.data as any).value;
        return `The sum of ${input.a} and ${input.b} is ${value}.`;
      }
      return toolResult.display;

    case "echo":
      if (toolResult.success && toolResult.data) {
        return `Here’s what you asked me to echo: "${(toolResult.data as any).message}"`;
      }
      return toolResult.display;

    default:
      return toolResult.display;
  }
}
