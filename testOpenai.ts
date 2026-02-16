import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function test() {
  console.log("Key loaded:", process.env.OPENAI_API_KEY ? "YES" : "NO");

  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "Say hello" }],
    });

    console.log("✅ OpenAI Working:");
    console.log(res.choices[0].message.content);
  } catch (err: any) {
    console.error("❌ Error:", err.message);
  }
}

test();
