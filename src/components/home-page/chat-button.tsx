"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X, Send, Bot, User, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import Link from "next/link";

interface RecommendedProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  availability: string;
  inStock: boolean;
  href: string;
}

interface Message {
  id: string;
  content: string;
  sender: "user" | "ai";
  timestamp: Date;
  products?: RecommendedProduct[];
}

const CHAT_HISTORY_KEY = "digital-electronics-assistant-history-v1";
const MAX_SAVED_MESSAGES = 60;

function createWelcomeMessage(): Message {
  return {
    id: "welcome",
    content: "Hello! Welcome to our electronics store. How can I help you today?",
    sender: "ai",
    timestamp: new Date(),
  };
}

export default function ChatButton() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([createWelcomeMessage()]);

  useEffect(() => {
    try {
      const savedHistory = window.localStorage.getItem(CHAT_HISTORY_KEY);
      if (savedHistory) {
        const parsedHistory: unknown = JSON.parse(savedHistory);
        if (Array.isArray(parsedHistory)) {
          const restoredMessages = parsedHistory
            .filter(
              (entry): entry is Omit<Message, "timestamp"> & { timestamp: string } =>
                entry !== null &&
                typeof entry === "object" &&
                typeof entry.id === "string" &&
                typeof entry.content === "string" &&
                (entry.sender === "user" || entry.sender === "ai") &&
                typeof entry.timestamp === "string"
            )
            .slice(-MAX_SAVED_MESSAGES)
            .map((entry) => ({ ...entry, timestamp: new Date(entry.timestamp) }));

          if (restoredMessages.length > 0) setMessages(restoredMessages);
        }
      }
    } catch (error) {
      console.error("Could not restore assistant chat history:", error);
    } finally {
      setHistoryLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!historyLoaded) return;

    try {
      window.localStorage.setItem(
        CHAT_HISTORY_KEY,
        JSON.stringify(messages.slice(-MAX_SAVED_MESSAGES))
      );
    } catch (error) {
      console.error("Could not save assistant chat history:", error);
    }
  }, [historyLoaded, messages]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const clearHistory = () => {
    setMessages([createWelcomeMessage()]);
    setMessage("");
  };

  if (pathname.startsWith("/dashboard")) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    const newUserMessage: Message = {
      id: Date.now().toString(),
      content: message,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setMessage("");

    setIsLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!response.ok) {
        throw new Error("The assistant could not process this request.");
      }
      const data = await response.json();

      const recommendedProducts: RecommendedProduct[] = Array.isArray(data.products)
        ? data.products
        : [];

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.answer,
        sender: "ai",
        timestamp: new Date(),
        products: recommendedProducts,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error fetching AI response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content:
          "There was an issue connecting to the AI service. Please try again later.",
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors z-50"
        aria-label="Chat with us"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-x-3 bottom-20 h-[min(500px,calc(100dvh-6rem))] max-h-[calc(100dvh-6rem)] bg-white rounded-lg shadow-xl flex flex-col z-50 border border-gray-200 sm:inset-x-auto sm:right-6 sm:w-[400px]">
          {/* Chat Header */}
          <div className="bg-red-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
            <div className="flex items-center">
              <Bot className="h-5 w-5 mr-2" />
              <h3 className="font-medium">Digital Assistant</h3>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={clearHistory}
                disabled={isLoading}
                className="text-white hover:text-gray-200 disabled:opacity-50"
                aria-label="Clear chat history"
                title="Clear chat history"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                onClick={toggleChat}
                className="text-white hover:text-gray-200"
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-4"
            role="log"
            aria-live="polite"
            aria-label="Conversation messages"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.sender === "user"
                      ? "bg-red-500 text-white rounded-br-none"
                      : "bg-gray-100 text-gray-800 rounded-bl-none"
                  }`}
                >
                  <div className="flex items-center mb-1">
                    {msg.sender === "ai" ? (
                      <Bot className="h-4 w-4 mr-1" />
                    ) : (
                      <User className="h-4 w-4 mr-1" />
                    )}
                    <span className="text-xs opacity-75">
                      {msg.sender === "ai" ? "Digital Assistant" : "You"}
                    </span>
                  </div>
                  <div className="prose">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {msg.products.map((product) => (
                        <Link
                          key={product.id}
                          href={product.href}
                          className="block rounded-md border border-gray-200 bg-white p-3 text-gray-800 hover:border-red-400 hover:bg-red-50"
                        >
                          <span className="block text-sm font-semibold">
                            {product.name}
                          </span>
                          <span className="mt-1 block text-xs text-gray-600">
                            {product.category} · ${product.price.toFixed(2)}
                          </span>
                          <span className="mt-1 block text-xs text-gray-500">
                            {product.inStock ? product.availability : "Out of stock"}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                  <div className="text-right mt-1">
                    <span className="text-xs opacity-75" suppressHydrationWarning>
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg px-4 py-2 max-w-[80%]">
                  <p className="text-sm text-gray-500">Typing...</p>
                </div>
              </div>
            )}
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSendMessage}
            className="border-t border-gray-200 p-4 flex items-center"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label="Message the digital assistant"
              placeholder="Type your message..."
              className="min-w-0 flex-1 border border-gray-300 rounded-l-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent h-10"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="shrink-0 bg-red-600 text-white px-4 py-2 rounded-r-md hover:bg-red-700 transition-colors h-10 disabled:opacity-50"
              disabled={!message.trim() || isLoading}
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
