import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";

// Load .env.local manually
try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf-8");
        content.split("\n").forEach(line => {
            const match = line.match(/^([^=]+)=(.*)$/);
            if (match) {
                process.env[match[1]] = match[2].trim();
            }
        });
        console.log("Loaded .env.local");
    } else {
        console.log(".env.local not found");
    }
} catch (e) {
    console.error("Error loading .env.local", e);
}

const apiKey = process.env.GEMINI_API_KEY || "";
console.log(`API Key present: ${!!apiKey}`);
console.log(`API Key length: ${apiKey.length}`);

try {
    console.log("Initializing GoogleGenerativeAI...");
    const client = new GoogleGenerativeAI(apiKey);
    console.log("Client initialized.");

    const model = client.getGenerativeModel({ model: "gemini-2.0-flash" });
    console.log("Model initialized.");

    console.log("Starting chat...");
    const chat = model.startChat({ history: [] });

    console.log("Sending message...");
    chat.sendMessage("Hello").then((result) => {
        console.log("Response received:");
        console.log(result.response.text());
    }).catch((err) => {
        console.error("Error sending message:", err);
        if (err.message) console.error("Message:", err.message);
    });

} catch (error) {
    console.error("Error during initialization:", error);
}
