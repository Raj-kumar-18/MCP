import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function main() {
  // Create a stdio transport that connects to the server
  const transport = new StdioClientTransport({
    command: "tsx",
    args: ["server.ts"],
  });

  const client = new Client({
    name: "test-client",
    version: "1.0.0",
  });

  try {
    // Connect to server
    await client.connect(transport);
    console.log("✅ Connected to MCP server\n");

    // List available tools
    console.log("📋 Listing available tools...");
    const toolsList = await client.listTools();
    console.log(`Found ${toolsList.tools.length} tools:\n`);
    toolsList.tools.forEach((tool) => {
      console.log(`  • ${tool.name}: ${tool.description}`);
    });
    console.log();

    // Test add_numbers tool
    console.log("🧮 Testing add_numbers tool...");
    const addResult = await client.callTool({
      name: "add_numbers",
      arguments: { a: 15, b: 25 },
    });
    console.log(`  Input: a=15, b=25`);
    const addContent = (addResult as any).content?.[0];
    console.log(
      `  Result: ${addContent?.type === "text" ? addContent.text : "N/A"}\n`
    );

    // Test get_weather tool
    console.log("🌤️  Testing get_weather tool...");
    const weatherResult = await client.callTool({
      name: "get_weather",
      arguments: { location: "london" },
    });
    console.log(`  Input: location="london"`);
    const weatherContent = (weatherResult as any).content?.[0];
    console.log(
      `  Result:\n${weatherContent?.type === "text" ? weatherContent.text : "N/A"}\n`
    );

    // Test echo tool
    console.log("🔊 Testing echo tool...");
    const echoResult = await client.callTool({
      name: "echo",
      arguments: { message: "Hello from MCP Client!" },
    });
    console.log(`  Input: message="Hello from MCP Client!"`);
    const echoContent = (echoResult as any).content?.[0];
    console.log(
      `  Result: ${echoContent?.type === "text" ? echoContent.text : "N/A"}\n`
    );

    console.log("✅ All tests completed successfully!");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await transport.close();
  }
}

main();
