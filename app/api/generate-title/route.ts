import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "https://space.ai-builders.com/backend/v1",
  apiKey: process.env.AI_BUILDER_TOKEN,
});

export async function POST(req: NextRequest) {
  let firstMessage = "";
  
  try {
    const body = await req.json();
    firstMessage = body.firstMessage || "";

    if (!process.env.AI_BUILDER_TOKEN) {
      return NextResponse.json(
        { error: "AI_BUILDER_TOKEN 未配置" },
        { status: 500 }
      );
    }

    if (!firstMessage || firstMessage.trim().length === 0) {
      return NextResponse.json(
        { error: "消息内容不能为空" },
        { status: 400 }
      );
    }

    // 使用 AI 生成标题
    const completion = await openai.chat.completions.create({
      model: "grok-4-fast",
      messages: [
        {
          role: "system",
          content: "你是一个标题生成助手。根据用户的第一条消息，生成一个简洁、有意义的对话标题（最多6个中文字符，不要包含标点符号）。只返回标题，不要其他内容。",
        },
        {
          role: "user",
          content: `请为以下消息生成一个简洁的标题：\n\n${firstMessage}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 20,
    });

    const title = completion.choices[0]?.message?.content?.trim() || "新对话";

    // 清理标题：移除可能的引号、标点等
    const cleanTitle = title
      .replace(/["'""]/g, "")
      .replace(/[。，、！？]/g, "")
      .trim()
      .slice(0, 10); // 最多10个字符

    return NextResponse.json({ title: cleanTitle || "新对话" });
  } catch (error: any) {
    console.error("Generate title error:", error);
    // 如果生成标题失败，使用消息的前30个字符作为标题
    const fallbackTitle = firstMessage
      ? firstMessage.slice(0, 30) + (firstMessage.length > 30 ? "..." : "")
      : "新对话";
    return NextResponse.json({ title: fallbackTitle });
  }
}
