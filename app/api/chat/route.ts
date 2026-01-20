import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "https://space.ai-builders.com/backend/v1",
  apiKey: process.env.AI_BUILDER_TOKEN,
});

export async function POST(req: NextRequest) {
  try {
    const { messages, model = "grok-4-fast", stream = false } = await req.json();

    if (!process.env.AI_BUILDER_TOKEN) {
      return NextResponse.json(
        { error: "AI_BUILDER_TOKEN 未配置" },
        { status: 500 }
      );
    }

    const completion = await openai.chat.completions.create({
      model,
      messages,
      stream,
      temperature: 0.7,
    });

    if (stream) {
      // 流式响应处理
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          for await (const chunk of completion as any) {
            const data = `data: ${JSON.stringify(chunk)}\n\n`;
            controller.enqueue(encoder.encode(data));
          }
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    return NextResponse.json(completion);
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: error.message || "请求失败" },
      { status: 500 }
    );
  }
}
