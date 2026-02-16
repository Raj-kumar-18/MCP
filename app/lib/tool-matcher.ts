import { tools, ToolDefinition } from "./tools";

/**
 * Lightweight keyword-based tool matcher for demo mode
 * Returns the best matching tool based on query keywords
 */
export function matchDemoTool(query: string): ToolDefinition | null {
  const lower = query.toLowerCase();

  for (const tool of tools) {
    switch (tool.name) {
      case "get_weather":
        if (lower.includes("weather") || lower.includes("temperature")) return tool;
        break;
      case "add_numbers":
        if (/\d+\s*\+\s*\d+/.test(lower) || lower.includes("sum") || lower.includes("add")) return tool;
        break;
      case "echo":
        if (lower.startsWith("echo")) return tool;
        break;
    }
  }

  return null;
}
