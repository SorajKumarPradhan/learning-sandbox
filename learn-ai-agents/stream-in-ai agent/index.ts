//learn about stream in ai agent
import OpenAI from "openai";
import "dotenv/config";

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

async function streamAgent(prompt: string) {
  const stream = await client.chat.completions.create({
    model: "gemini-3.5-flash-lite",
    messages: [
      {
        role: "system",
        content: "you are a helpfull assistant",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta.content || " ";
    if (content) {
      console.log(`[CHUNK]: ${content}`);
    }
    // console.log(content);
  }
}

streamAgent("write something about js");
