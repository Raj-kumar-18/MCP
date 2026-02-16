import {
  Server,
} from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Define Zod schemas for requests
const ListToolsRequestSchema = z.object({
  method: z.literal("tools/list"),
  jsonrpc: z.string().optional(),
  id: z.union([z.string(), z.number()]).optional(),
  params: z.object({}).optional(),
});

const CallToolRequestSchema = z.object({
  method: z.literal("tools/call"),
  jsonrpc: z.string().optional(),
  id: z.union([z.string(), z.number()]).optional(),
  params: z.object({
    name: z.string(),
    arguments: z.record(z.string(), z.unknown()).optional(),
  }),
});

// Initialize the MCP server with tools capability
const server = new Server(
  {
    name: "nextjs-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle list tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "add_numbers",
          description: "Add two numbers together",
          inputSchema: {
            type: "object",
            properties: {
              a: {
                type: "number",
                description: "First number",
              },
              b: {
                type: "number",
                description: "Second number",
              },
            },
            required: ["a", "b"],
          },
        },
        {
          name: "get_weather",
          description: "Get weather information for a location (mock data)",
          inputSchema: {
            type: "object",
            properties: {
              location: {
                type: "string",
                description: "City or location name",
              },
            },
            required: ["location"],
          },
        },
        {
          name: "echo",
          description: "Echo back a message",
          inputSchema: {
            type: "object",
            properties: {
              message: {
                type: "string",
                description: "Message to echo back",
              },
            },
            required: ["message"],
          },
        },
      ],
    };
  }
);

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "add_numbers": {
          if (typeof args.a !== "number" || typeof args.b !== "number") {
            return {
              content: [
                {
                  type: "text",
                  text: "Error: Both a and b must be numbers",
                },
              ],
            };
          }
          const result = args.a + args.b;
          return {
            content: [
              {
                type: "text",
                text: `${args.a} + ${args.b} = ${result}`,
              },
            ],
          };
        }

        case "get_weather": {
          if (typeof args.location !== "string") {
            return {
              content: [
                {
                  type: "text",
                  text: "Error: location must be a string",
                },
              ],
            };
          }
          
          // Realistic weather data by location
          const weatherByLocation: Record<string, { temp: number; condition: string; humidity: number; windSpeed: number }> = {
            "new york": { temp: 8, condition: "Cloudy", humidity: 65, windSpeed: 15 },
            "london": { temp: 6, condition: "Rainy", humidity: 75, windSpeed: 20 },
            "tokyo": { temp: 12, condition: "Sunny", humidity: 55, windSpeed: 10 },
            "dubai": { temp: 32, condition: "Sunny", humidity: 35, windSpeed: 8 },
            "sydney": { temp: 25, condition: "Sunny", humidity: 60, windSpeed: 12 },
            "paris": { temp: 9, condition: "Cloudy", humidity: 70, windSpeed: 18 },
            "moscow": { temp: -2, condition: "Snowy", humidity: 80, windSpeed: 22 },
            "singapore": { temp: 28, condition: "Rainy", humidity: 80, windSpeed: 10 },
            "toronto": { temp: 5, condition: "Cloudy", humidity: 68, windSpeed: 16 },
            "bangalore": { temp: 26, condition: "Sunny", humidity: 60, windSpeed: 12 },
          };
          
          const locationKey = args.location.toLowerCase();
          const weatherData = weatherByLocation[locationKey];
          
          // Add slight randomness to make it more realistic
          const mockWeather = weatherData
            ? {
                location: args.location,
                temperature: weatherData.temp + Math.floor(Math.random() * 5) - 2,
                condition: weatherData.condition,
                humidity: weatherData.humidity + Math.floor(Math.random() * 10) - 5,
                windSpeed: weatherData.windSpeed + Math.floor(Math.random() * 6) - 3,
              }
            : {
                location: args.location,
                temperature: Math.floor(Math.random() * 30) + 5,
                condition: ["Sunny", "Cloudy", "Rainy", "Snowy"][Math.floor(Math.random() * 4)],
                humidity: Math.floor(Math.random() * 100),
                windSpeed: Math.floor(Math.random() * 25),
              };
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(mockWeather, null, 2),
              },
            ],
          };
        }

        case "echo": {
          if (typeof args.message !== "string") {
            return {
              content: [
                {
                  type: "text",
                  text: "Error: message must be a string",
                },
              ],
            };
          }
          return {
            content: [
              {
                type: "text",
                text: `Echo: ${args.message}`,
              },
            ],
          };
        }

        default:
          return {
            content: [
              {
                type: "text",
                text: `Error: Unknown tool: ${name}`,
              },
            ],
          };
      }
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
      };
    }
  }
);

// Start the server with stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio transport");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
