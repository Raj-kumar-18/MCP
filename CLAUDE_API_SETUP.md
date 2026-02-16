# Claude API Integration Setup

## Quick Start

You now have a direct Claude API integration! This lets you use your MCP tools directly with Claude.

### Step 1: Get Your API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign in with your Anthropic account
3. Click "API keys" in the left sidebar
4. Create a new API key
5. Copy it (keep it secret!)

### Step 2: Set Environment Variable

**Option A: Run with command (easiest for testing)**
```cmd
set ANTHROPIC_API_KEY=your-actual-api-key-here
npx tsx claude-integration.ts
```

**Option B: Create .env file**
Create `.env.local` in the project root:
```
ANTHROPIC_API_KEY=your-actual-api-key-here
```

Then run:
```cmd
npm run claude:test
```

**Option C: Windows PowerShell**
```powershell
$env:ANTHROPIC_API_KEY='your-actual-api-key-here'
npx tsx claude-integration.ts
```

### Step 3: Run the Test

```cmd
npm run claude:test
```

### Example Output

When you run it successfully, you'll see Claude using your tools:

```
🚀 Claude MCP Integration Test

👤 User: What is 25 plus 17?
────────────────────────────────────────────────────────────
🔧 Using tool: add_numbers
   Input: {"a":25,"b":17}
   Result: {"success":true,"result":"25 + 17 = 42","value":42}

🤖 Claude: The sum of 25 and 17 is 42.
```

## Available Tools

Claude will automatically detect and use these tools:

### 1. **add_numbers**
- Input: `a` (number), `b` (number)
- Output: Sum and result string
- Example: "Add 15 and 25"

### 2. **get_weather**
- Input: `location` (string)
- Supported cities: London, Dubai, Tokyo, Sydney, Paris, Moscow, Singapore, Toronto, Bangalore, New York
- Output: Temperature, condition, humidity, wind speed
- Example: "What's the weather in Paris?"

### 3. **echo**
- Input: `message` (string)
- Output: Echoes the message back
- Example: "Echo 'Hello World'"

## How It Works

1. You send a message to Claude
2. Claude sees your three MCP tools available
3. If Claude thinks a tool is useful, it calls it
4. The tool runs and returns a result
5. Claude sees the result and responds naturally

### Multi-Step Example

You can ask Claude to do things that require multiple tools:
```
"Get the weather in Tokyo and London and add their temperatures together"
```

Claude will:
1. Call `get_weather` for Tokyo (returns 12°C)
2. Call `get_weather` for London (returns 6°C)
3. Call `add_numbers` to add them (returns 18)
4. Respond with the answer

## Troubleshooting

### Error: "invalid x-api-key"
- Check you copied the API key correctly
- Make sure there are no extra spaces
- Verify ANTHROPIC_API_KEY environment variable is set correctly

### Error: "Command 'tsx' not found"
- Use `npx tsx` instead
- Or install globally: `npm install -g tsx`

### Error: "Module not found"
- Run `npm install` to make sure dependencies are installed
- Check @anthropic-ai/sdk is in package.json

### Claude doesn't use tools
- Ask more specific questions that clearly require tool usage
- Example: "What is 10 plus 5?" vs "Do some math"

## Architecture

This integration has **three options**:

### 1. **Direct Claude API** (What we just set up ✓)
- File: `claude-integration.ts`
- Run: `npm run claude:test`
- Usage: Programmatic access to Claude + your tools
- Best for: Automated workflows, testing, integrations

### 2. **Claude Desktop Integration** (Alternative)
- File: `CLAUDE_SETUP.md` (if you created it earlier)
- MCP Server at: `server.ts`
- Usage: Tools appear in Claude Desktop app
- Best for: Interactive chat, manual testing

### 3. **Web Dashboard** (Already running!)
- Access: http://localhost:3000/tools
- Files: `app/tools/page.tsx` + `app/api/tools/route.ts`
- Usage: Beautiful web interface for testing
- Best for: Visual testing, demos

## Testing Different Models

You can test with different Claude models by editing `claude-integration.ts`:

```typescript
const response = await client.messages.create({
  model: "claude-3-5-sonnet-20241022",  // Change this
  // ...
});
```

Available models:
- `claude-3-5-sonnet-20241022` (Latest, recommended) ✓
- `claude-3-opus-20250219`
- `claude-3-haiku-20250307`

## Cost Estimate

- Claude Sonnet: ~$3 per million input tokens
- Each test query ≈ 500-1000 tokens
- Running the test suite costs pennies

## Next Steps

1. ✅ Set up API key from console.anthropic.com
2. ✅ Run `npm run claude:test` to test
3. 🔄 Integrate into your application
4. 🚀 Build cool things!

## Integration in Your App

To use Claude in your Next.js app:

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const response = await client.messages.create({
  model: "claude-3-5-sonnet-20241022",
  max_tokens: 1024,
  tools: [/* your tools */],
  messages: [{ role: "user", content: userInput }],
});
```

## Questions?

- Anthropic Docs: https://docs.anthropic.com
- API Reference: https://docs.anthropic.com/en/api/getting-started
- Community: https://discord.gg/anthropic
