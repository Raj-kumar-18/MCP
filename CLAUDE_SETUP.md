# Claude MCP Integration Guide

## Setup Instructions for Claude Desktop

### Step 1: Locate the Claude Configuration File

The Claude Desktop configuration file is located at:
```
C:\Users\[YourUsername]\AppData\Local\Claude\claude_desktop_config.json
```

### Step 2: Create or Edit the Configuration

1. Open the file location (or create it if it doesn't exist)
2. Add or update the configuration with your MCP server:

```json
{
  "mcpServers": {
    "nextjs-mcp-server": {
      "command": "tsx",
      "args": ["server.ts"],
      "cwd": "c:\\Rajkumar\\Raj Kumar\\Nextjs\\mcp",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### Step 3: Restart Claude Desktop

1. Close Claude Desktop completely
2. Reopen Claude Desktop
3. The server will automatically connect

### Step 4: Use Your Tools in Claude

Once connected, you can ask Claude to:
- **"Add 15 and 25"** → Uses the `add_numbers` tool
- **"What's the weather in London?"** → Uses the `get_weather` tool
- **"Echo this message: Hello World"** → Uses the `echo` tool

Claude will automatically call the appropriate tool when you ask!

## Troubleshooting

### If tools don't appear:
1. Make sure `tsx` is installed globally: `npm install -g tsx`
2. Check that the `cwd` path is correct (use backslashes `\\`)
3. Restart Claude Desktop
4. Check Claude's logs for errors

### To verify your MCP server works:
```bash
npm run mcp:test
```

This will show all tools are functioning correctly.

## Architecture

Your setup:
- **MCP Server** (TypeScript) - Runs at `c:\Rajkumar\Raj Kumar\Nextjs\mcp\server.ts`
- **Claude Desktop** - Connects via stdio transport
- **Web UI** - Available at `http://localhost:3000/tools`
- **API Routes** - Handle tool calls via REST

All three work together:
1. Claude Desktop connects to your MCP server
2. Web UI makes REST calls to the API
3. Both can use the same tools

## Your Available Tools

### 1. add_numbers
- **Input**: `a` (number), `b` (number)
- **Output**: Sum of the two numbers
- **Example**: `add_numbers(15, 25)` → `40`

### 2. get_weather
- **Input**: `location` (string)
- **Output**: Weather data (temp, condition, humidity, windSpeed)
- **Supported Cities**: London, Dubai, Tokyo, Sydney, Paris, Moscow, Singapore, Toronto, Bangalore, New York
- **Example**: `get_weather("London")` → `{ temp: 6, condition: "Rainy", ... }`

### 3. echo
- **Input**: `message` (string)
- **Output**: Echoed message
- **Example**: `echo("Hello")` → `"Echo: Hello"`

## Next Steps

1. ✅ MCP Server is running (`npm run dev`)
2. ✅ Web UI is ready at `http://localhost:3000/tools`
3. ⏳ Configure Claude Desktop with the config above
4. 🚀 Start using your tools in Claude!

Good luck! Your MCP server is production-ready! 🎉
