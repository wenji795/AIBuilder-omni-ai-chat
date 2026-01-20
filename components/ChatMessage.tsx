"use client";

import { Message } from "@/types";
import { useEffect, useRef, useState } from "react";

interface ChatMessageProps {
  message: Message;
  onEdit?: (messageId: string, newContent: string) => void;
  isEditing?: boolean;
  onStartEdit?: (messageId: string) => void;
  onCancelEdit?: () => void;
  onQuote?: (quotedText: string) => void;
}

export default function ChatMessage({ 
  message, 
  onEdit, 
  isEditing = false,
  onStartEdit,
  onCancelEdit,
  onQuote
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const messageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [editContent, setEditContent] = useState(message.content);
  const [selectedText, setSelectedText] = useState("");
  const [quoteButtonPosition, setQuoteButtonPosition] = useState<{ x: number; y: number } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messageRef.current) {
      messageRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [message]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [isEditing]);

  useEffect(() => {
    setEditContent(message.content);
  }, [message.content]);

  // 处理文本选择
  useEffect(() => {
    let clearTimer: NodeJS.Timeout | null = null;

    const handleSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) {
        // 延迟清除按钮，给用户时间点击
        if (clearTimer) {
          clearTimeout(clearTimer);
        }
        clearTimer = setTimeout(() => {
          setQuoteButtonPosition(null);
          setSelectedText("");
        }, 200);
        return;
      }

      const range = selection.getRangeAt(0);
      const selectedText = range.toString().trim();

      // 只对AI消息且不在编辑模式下处理
      if (!isUser && !isEditing && selectedText.length > 0 && contentRef.current?.contains(range.commonAncestorContainer)) {
        const rect = range.getBoundingClientRect();
        setSelectedText(selectedText);
        setQuoteButtonPosition({
          x: rect.left + rect.width / 2,
          y: rect.top - 10,
        });
        // 清除之前的延迟清除
        if (clearTimer) {
          clearTimeout(clearTimer);
          clearTimer = null;
        }
      } else {
        // 延迟清除按钮
        if (clearTimer) {
          clearTimeout(clearTimer);
        }
        clearTimer = setTimeout(() => {
          setQuoteButtonPosition(null);
          setSelectedText("");
        }, 200);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // 如果点击的是引用按钮，不清除
      if (target.closest('.quote-button')) {
        return;
      }
      
      // 如果点击的是消息内容区域，不清除
      if (contentRef.current?.contains(target)) {
        return;
      }
      
      // 点击其他区域时，延迟清除按钮（但不清除选择，让用户自然取消选择）
      if (clearTimer) {
        clearTimeout(clearTimer);
      }
      clearTimer = setTimeout(() => {
        const selection = window.getSelection();
        const hasSelection = selection && selection.rangeCount > 0 && selection.toString().trim().length > 0;
        // 只有在没有选中文本时才清除按钮
        if (!hasSelection) {
          setQuoteButtonPosition(null);
          setSelectedText("");
        }
      }, 100);
    };

    document.addEventListener("selectionchange", handleSelection);
    document.addEventListener("mouseup", handleSelection);
    // 使用捕获阶段，确保在其他点击处理之前执行
    document.addEventListener("mousedown", handleClickOutside, true);

    return () => {
      if (clearTimer) {
        clearTimeout(clearTimer);
      }
      document.removeEventListener("selectionchange", handleSelection);
      document.removeEventListener("mouseup", handleSelection);
      document.removeEventListener("mousedown", handleClickOutside, true);
    };
  }, [isUser, isEditing]);

  const handleQuote = () => {
    if (onQuote && selectedText) {
      onQuote(selectedText);
      setQuoteButtonPosition(null);
      setSelectedText("");
      window.getSelection()?.removeAllRanges();
    }
  };

  const handleSave = () => {
    if (onEdit && editContent.trim() && editContent !== message.content) {
      onEdit(message.id, editContent.trim());
    } else if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const handleCancel = () => {
    setEditContent(message.content);
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  return (
    <div
      className={`group flex gap-4 p-4 ${
        isUser ? "bg-gray-50 dark:bg-gray-900" : "bg-white dark:bg-gray-800"
      }`}
      ref={messageRef}
    >
      {/* 头像 */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser
            ? "bg-green-500 text-white"
            : "bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200"
        }`}
      >
        {isUser ? (
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        )}
      </div>

      {/* 消息内容 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {isUser ? "你" : "AI"}
          </div>
          {isUser && !isEditing && onStartEdit && (
            <button
              onClick={() => onStartEdit(message.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-opacity"
              title="编辑消息"
            >
              <svg
                className="w-4 h-4 text-gray-500 dark:text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <textarea
              ref={textareaRef}
              value={editContent}
              onChange={(e) => {
                setEditContent(e.target.value);
                if (textareaRef.current) {
                  textareaRef.current.style.height = "auto";
                  textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
                }
              }}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-blue-500 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 min-h-[60px] max-h-[300px] overflow-y-auto"
              rows={3}
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
              >
                保存并重新发送
              </button>
              <button
                onClick={handleCancel}
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg transition-colors"
              >
                取消
              </button>
            </div>
            <div className="text-xs text-gray-400">
              按 Enter 保存，Shift+Enter 换行，Esc 取消
            </div>
          </div>
        ) : (
          <>
            <div 
              ref={contentRef}
              className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words select-text"
            >
              {message.content}
            </div>
            {message.quotedText && (
              <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r text-sm text-gray-700 dark:text-gray-300">
                <div className="font-medium mb-1 text-blue-600 dark:text-blue-400">引用内容：</div>
                <div className="italic">{message.quotedText}</div>
              </div>
            )}
            <div className="text-xs text-gray-400 mt-2">
              {new Date(message.timestamp).toLocaleTimeString("zh-CN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            {/* 引用按钮 */}
            {quoteButtonPosition && !isUser && (
              <div
                className="fixed z-50 quote-button"
                style={{
                  left: `${quoteButtonPosition.x}px`,
                  top: `${quoteButtonPosition.y}px`,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <button
                  onClick={handleQuote}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg shadow-lg flex items-center gap-2 transition-colors quote-button"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                  引用并追问
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
