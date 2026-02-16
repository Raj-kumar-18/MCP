import { executeSqlQuery, executeSqlProcedure } from "./db";

export interface ToolResult {
  success: boolean;
  data?: unknown;     // structured result
  error?: string;
  display: string;    // UI-safe text
}

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: any;
}

export const weatherData: Record<string, { temp: number; condition: string }> = {
  london: { temp: 6, condition: "Rainy" },
  dubai: { temp: 32, condition: "Sunny" },
  tokyo: { temp: 12, condition: "Sunny" },
  bangalore: { temp: 26, condition: "Sunny" },
  "new york": { temp: 8, condition: "Cloudy" },
};

export const tools: ToolDefinition[] = [
  {
    name: "add_numbers",
    description: "Add two numbers together",
    input_schema: {
      type: "object",
      properties: {
        a: { type: "number" },
        b: { type: "number" },
      },
      required: ["a", "b"],
    },
  },
  {
    name: "get_weather",
    description: "Get weather for a location",
    input_schema: {
      type: "object",
      properties: {
        location: { type: "string" },
      },
      required: ["location"],
    },
  },
  {
    name: "echo",
    description: "Echo back a message",
    input_schema: {
      type: "object",
      properties: {
        message: { type: "string" },
      },
      required: ["message"],
    },
  },
  {
    name: "sql_query",
    description: "Execute a SQL Server query",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string" },
        params: { type: "object" },
      },
      required: ["query"],
    },
  },
  {
    name: "sql_procedure",
    description: "Execute a SQL Server stored procedure",
    input_schema: {
      type: "object",
      properties: {
        procedureName: { type: "string" },
        params: { type: "object" },
      },
      required: ["procedureName"],
    },
  },
];

export async function executeTool(name: string, input: any): ToolResult {
  switch (name) {
    case "add_numbers": {
      const value = input.a + input.b;
      return {
        success: true,
        data: { value },
        display: `${input.a} + ${input.b} = ${value}`,
      };
    }

    case "get_weather": {
      const location = input.location.toLowerCase();
      const weather = weatherData[location];

      if (!weather) {
        return {
          success: false,
          error: "Location not found",
          display: "Location not found",
        };
      }

      return {
        success: true,
        data: weather,
        display: `${input.location}: ${weather.temp}°C, ${weather.condition}`,
      };
    }

    case "echo":
      return {
        success: true,
        data: { message: input.message },
        display: `Echo: ${input.message}`,
      };

    case "sql_query": {
      try {
        const result = await executeSqlQuery(input.query, input.params);
        return { success: true, data: result, display: `SQL query executed successfully.` };
      } catch (error: any) {
        return { success: false, error: error.message, display: `SQL query failed: ${error.message}` };
      }
    }

    case "sql_procedure": {
      try {
        const result = await executeSqlProcedure(input.procedureName, input.params);
        return { success: true, data: result, display: `SQL procedure executed successfully.` };
      } catch (error: any) {
        return { success: false, error: error.message, display: `SQL procedure failed: ${error.message}` };
      }
    }

    default:
      return {
        success: false,
        error: "Unknown tool",
        display: "Unknown tool",
      };
  }
}
