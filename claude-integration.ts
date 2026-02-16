import Anthropic from "@anthropic-ai/sdk";

// Tool definitions for Claude
const tools = [
  {
    name: "add_numbers",
    description: "Add two numbers together",
    input_schema: {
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
    description:
      "Get weather information for a location. Supports: London, Dubai, Tokyo, Sydney, Paris, Moscow, Singapore, Toronto, Bangalore, New York",
    input_schema: {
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
    input_schema: {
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
];

// Weather data
const weatherByLocation: Record<
  string,
  { temp: number; condition: string; humidity: number; windSpeed: number }
> = {
  london: { temp: 6, condition: "Rainy", humidity: 75, windSpeed: 20 },
  dubai: { temp: 32, condition: "Sunny", humidity: 35, windSpeed: 8 },
  tokyo: { temp: 12, condition: "Sunny", humidity: 55, windSpeed: 10 },
  sydney: { temp: 25, condition: "Sunny", humidity: 60, windSpeed: 12 },
  paris: { temp: 9, condition: "Cloudy", humidity: 70, windSpeed: 18 },
  moscow: { temp: -2, condition: "Snowy", humidity: 80, windSpeed: 22 },
  singapore: { temp: 28, condition: "Rainy", humidity: 80, windSpeed: 10 },
  toronto: { temp: 5, condition: "Cloudy", humidity: 68, windSpeed: 16 },
  bangalore: { temp: 26, condition: "Sunny", humidity: 60, windSpeed: 12 },
  "new york": { temp: 8, condition: "Cloudy", humidity: 65, windSpeed: 15 },
};

// Tool execution function
function executeTool(
  toolName: string,
  toolInput: Record<string, unknown>
): string {
  switch (toolName) {
    case "add_numbers": {
      const a = toolInput.a as number;
      const b = toolInput.b as number;
      const result = a + b;
      return JSON.stringify({
        success: true,
        result: `${a} + ${b} = ${result}`,
        value: result,
      });
    }

    case "get_weather": {
      const location = (toolInput.location as string).toLowerCase();
      const weatherData = weatherByLocation[location];

      if (!weatherData) {
        return JSON.stringify({
          success: false,
          error: `Location "${toolInput.location}" not found. Try: London, Dubai, Tokyo, Sydney, Paris, Moscow, Singapore, Toronto, Bangalore, or New York`,
        });
      }

      const mockWeather = {
        location: toolInput.location,
        temperature: weatherData.temp + Math.floor(Math.random() * 5) - 2,
        condition: weatherData.condition,
        humidity: weatherData.humidity + Math.floor(Math.random() * 10) - 5,
        windSpeed: weatherData.windSpeed + Math.floor(Math.random() * 6) - 3,
      };

      return JSON.stringify({
        success: true,
        result: mockWeather,
      });
    }

    case "echo": {
      const message = toolInput.message as string;
      return JSON.stringify({
        success: true,
        result: `Echo: ${message}`,
      });
    }

    default:
      return JSON.stringify({
        success: false,
        error: `Unknown tool: ${toolName}`,
      });
  }
}

// Main Claude interaction function
async function runClaudeWithTools(userMessage: string) {
  const client = new Anthropic();

  console.log("\n👤 User: " + userMessage);
  console.log("─".repeat(60));

  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  let response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    tools: tools as Anthropic.Tool[],
    messages,
  });

  // Handle tool use loop
  while (response.stop_reason === "tool_use") {
    const toolUseBlock = response.content.find(
      (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
    );

    if (!toolUseBlock) break;

    const toolName = toolUseBlock.name;
    const toolInput = toolUseBlock.input as Record<string, unknown>;

    console.log(`\n🔧 Using tool: ${toolName}`);
    console.log(`   Input: ${JSON.stringify(toolInput)}`);

    const toolResult = executeTool(toolName, toolInput);
    console.log(`   Result: ${toolResult}`);

    // Add assistant response and tool result to messages
    messages.push({ role: "assistant", content: response.content });
    messages.push({
      role: "user",
      content: [
        {
          type: "tool_result",
          tool_use_id: toolUseBlock.id,
          content: toolResult,
        },
      ],
    });

    // Get next response
    response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      tools: tools as Anthropic.Tool[],
      messages,
    });
  }

  // Extract final text response
  const textBlock = response.content.find(
    (block): block is Anthropic.TextBlock => block.type === "text"
  );

  if (textBlock) {
    console.log("\n🤖 Claude: " + textBlock.text);
  }

  console.log("─".repeat(60));
}

// Test the integration
async function main() {
  console.log("🚀 Claude MCP Integration Test\n");

  // Test cases
  const testQueries = [
    "What is 25 plus 17?",
    "Tell me the weather in Tokyo",
    "Echo the message 'Hello from Claude!'",
    "Can you get the weather in London and add 10 and 5?",
  ];

  for (const query of testQueries) {
    await runClaudeWithTools(query);
    console.log("\n");
  }
}

main().catch(console.error);
