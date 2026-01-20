"use client";

import { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/Sidebar";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import { Message, Conversation, Model } from "@/types";

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState("grok-4-fast");
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [quotedText, setQuotedText] = useState<string | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 加载模型列表
  useEffect(() => {
    fetch("/api/models")
      .then((res) => res.json())
      .then((data) => {
        setModels(data.models);
      })
      .catch(console.error);
  }, []);

  // 从 localStorage 加载对话历史
  useEffect(() => {
    const saved = localStorage.getItem("conversations");
    if (saved) {
      const parsed = JSON.parse(saved).map((conv: any) => ({
        ...conv,
        createdAt: new Date(conv.createdAt),
        updatedAt: new Date(conv.updatedAt),
        messages: conv.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }));
      setConversations(parsed);
    }
  }, []);

  // 保存对话历史到 localStorage
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem("conversations", JSON.stringify(conversations));
    }
  }, [conversations]);

  // 加载当前对话的消息
  useEffect(() => {
    if (currentConversationId) {
      const conv = conversations.find((c) => c.id === currentConversationId);
      if (conv) {
        setMessages(conv.messages);
      }
    } else {
      setMessages([]);
    }
  }, [currentConversationId, conversations]);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createNewConversation = () => {
    const newConv: Conversation = {
      id: Date.now().toString(),
      title: "新对话",
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setConversations([newConv, ...conversations]);
    setCurrentConversationId(newConv.id);
    setMessages([]);
  };

  const selectConversation = (id: string) => {
    setCurrentConversationId(id);
  };

  const deleteConversation = (id: string) => {
    setConversations(conversations.filter((c) => c.id !== id));
    if (currentConversationId === id) {
      setCurrentConversationId(null);
      setMessages([]);
    }
  };

  const generateTitle = async (firstMessage: string, conversationId: string) => {
    try {
      const response = await fetch("/api/generate-title", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ firstMessage }),
      });

      if (response.ok) {
        const data = await response.json();
        const title = data.title || firstMessage.slice(0, 30) + (firstMessage.length > 30 ? "..." : "");
        
        setConversations((prevConversations) =>
          prevConversations.map((c) =>
            c.id === conversationId
              ? { ...c, title, updatedAt: new Date() }
              : c
          )
        );
      }
    } catch (error) {
      console.error("生成标题失败:", error);
      // 如果生成失败，使用消息的前30个字符作为标题
      const fallbackTitle = firstMessage.slice(0, 30) + (firstMessage.length > 30 ? "..." : "");
      setConversations((prevConversations) =>
        prevConversations.map((c) =>
          c.id === conversationId
            ? { ...c, title: fallbackTitle, updatedAt: new Date() }
            : c
        )
      );
    }
  };

  const handleQuote = (text: string) => {
    setQuotedText(text);
  };

  const handleClearQuote = () => {
    setQuotedText(undefined);
  };

  const sendMessage = async (content: string, quotedText?: string) => {
    let conversationId = currentConversationId;
    
    if (!conversationId) {
      // 创建新对话并获取 ID
      const newConv: Conversation = {
        id: Date.now().toString(),
        title: "新对话",
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setConversations([newConv, ...conversations]);
      setCurrentConversationId(newConv.id);
      setMessages([]);
      conversationId = newConv.id;
    }

    // 保存用户消息（content 只保存用户的问题，不包含引用文本）
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: content, // 只保存用户的问题
      timestamp: new Date(),
      quotedText: quotedText, // 引用内容单独保存，用于显示
    };

    const updatedMessages = [...messages, userMessage];
    
    // 清除引用
    setQuotedText(undefined);
    setMessages(updatedMessages);
    setIsLoading(true);

    // 标记是否是第一条消息
    const isFirstMessage = messages.length === 0;

    try {
      // 发送给 API 时，如果有引用内容，需要将其包含在消息中
      const messagesForAPI = updatedMessages.map((msg) => {
        if (msg.quotedText && msg.role === "user") {
          // 将引用内容和问题组合起来发送给 API
          return {
            role: msg.role,
            content: `引用内容：\n"${msg.quotedText}"\n\n${msg.content}`,
          };
        }
        return {
          role: msg.role,
          content: msg.content,
        };
      });

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: messagesForAPI,
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        throw new Error("请求失败");
      }

      const data = await response.json();
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.choices[0]?.message?.content || "抱歉，没有收到回复。",
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);

      // 更新对话
      if (conversationId) {
        setConversations((prevConversations) =>
          prevConversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: finalMessages,
                  updatedAt: new Date(),
                }
              : c
          )
        );

        // 如果是第一条消息，自动生成标题
        if (isFirstMessage) {
          generateTitle(content, conversationId);
        }
      }
    } catch (error) {
      console.error("发送消息失败:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "抱歉，发送消息时出现错误。请检查网络连接和 API 配置。",
        timestamp: new Date(),
      };
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditMessage = async (messageId: string, newContent: string) => {
    // 找到要编辑的消息的索引
    const messageIndex = messages.findIndex((msg) => msg.id === messageId);
    if (messageIndex === -1) return;

    // 更新消息内容
    const updatedMessages = messages.map((msg) =>
      msg.id === messageId ? { ...msg, content: newContent } : msg
    );

    // 删除该消息之后的所有消息（包括AI回复）
    const messagesUpToEdit = updatedMessages.slice(0, messageIndex + 1);
    setMessages(messagesUpToEdit);
    setEditingMessageId(null);
    setIsLoading(true);

    // 重新发送请求
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: messagesUpToEdit.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        throw new Error("请求失败");
      }

      const data = await response.json();
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: data.choices[0]?.message?.content || "抱歉，没有收到回复。",
        timestamp: new Date(),
      };

      const finalMessages = [...messagesUpToEdit, assistantMessage];
      setMessages(finalMessages);

      // 更新对话
      if (currentConversationId) {
        setConversations((prevConversations) =>
          prevConversations.map((c) =>
            c.id === currentConversationId
              ? {
                  ...c,
                  messages: finalMessages,
                  updatedAt: new Date(),
                }
              : c
          )
        );
      }
    } catch (error) {
      console.error("重新发送消息失败:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: "抱歉，重新发送消息时出现错误。请检查网络连接和 API 配置。",
        timestamp: new Date(),
      };
      setMessages([...messagesUpToEdit, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartEdit = (messageId: string) => {
    setEditingMessageId(messageId);
  };

  const handleCancelEdit = () => {
    setEditingMessageId(null);
  };

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900">
      {/* 侧边栏 */}
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={selectConversation}
        onNewConversation={createNewConversation}
        onDeleteConversation={deleteConversation}
      />

      {/* 主聊天区域 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 消息列表 */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                  AI Chat
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">
                  选择一个对话或开始新的对话
                </p>
                <button
                  onClick={createNewConversation}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  开始新对话
                </button>
              </div>
            </div>
          ) : (
            <div>
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onEdit={handleEditMessage}
                  isEditing={editingMessageId === message.id}
                  onStartEdit={handleStartEdit}
                  onCancelEdit={handleCancelEdit}
                  onQuote={handleQuote}
                />
              ))}
              {isLoading && (
                <div className="flex gap-4 p-4 bg-white dark:bg-gray-800">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                    <svg
                      className="w-5 h-5 animate-pulse"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                      AI
                    </div>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* 输入框 */}
        <ChatInput
          onSend={sendMessage}
          disabled={isLoading || editingMessageId !== null}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          models={models}
          quotedText={quotedText}
          onClearQuote={handleClearQuote}
        />
      </div>
    </div>
  );
}
