"use client";

import React, { useCallback, useRef, useState } from "react";
import { ArrowUp, Menu, Plus, RotateCcw, Sparkles } from "lucide-react";
import type {
  ChatApiResponse,
  ChatMessage,
  CurrencyCode,
  FinancialSnapshot,
  ToolId,
} from "@/lib/types";
import {
  DEFAULT_SNAPSHOT,
  detectToolFromMessage,
  generateFallbackReply,
} from "@/lib/financeMath";
import SidebarRail from "@/components/SidebarRail";
import WelcomeHero from "@/components/WelcomeHero";
import ToolsDrawer, { CALCULATOR_TOOLS } from "@/components/ToolsDrawer";
import ChatStream from "@/components/ChatStream";

export interface FinSmartWorkspaceProps {
  seoIntro?: React.ReactNode;
}

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function FinSmartWorkspace({ seoIntro }: FinSmartWorkspaceProps) {
  const [snapshot, setSnapshot] = useState<FinancialSnapshot>(DEFAULT_SNAPSHOT);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);
  const [isSidebarCollapsedDesktop, setIsSidebarCollapsedDesktop] =
    useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const adjustTextareaHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);

  const handleNewChat = useCallback(() => {
    setMessages([]);
    setActiveTool(null);
    setIsToolsOpen(false);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, []);

  const sendMessage = useCallback(
    async (rawText: string, explicitToolId?: ToolId) => {
      const text = rawText.trim();
      if (!text || isLoading) return;

      const inferredTool = explicitToolId ?? detectToolFromMessage(text);
      if (inferredTool) {
        setActiveTool(inferredTool);
        if (
          inferredTool === "education-loan" ||
          inferredTool === "general-loan"
        ) {
          setSnapshot((prev) => ({
            ...prev,
            activeLoan: inferredTool,
            costCutting: { ...prev.costCutting, targetLoan: inferredTool },
          }));
        }
      }

      const userMsg: ChatMessage = {
        id: createMessageId(),
        role: "user",
        content: text,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
      setIsLoading(true);

      let replyText = "";
      let resolvedTool: ToolId | undefined = inferredTool ?? undefined;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            financialSnapshot: snapshot,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as ChatApiResponse;
        replyText = data.reply;
        resolvedTool =
          explicitToolId ??
          data.detectedTool ??
          detectToolFromMessage(text) ??
          undefined;
      } catch {
        const fallback = generateFallbackReply(text, snapshot);
        replyText = fallback.reply;
        resolvedTool =
          explicitToolId ??
          fallback.detectedTool ??
          detectToolFromMessage(text) ??
          undefined;
      } finally {
        if (resolvedTool) {
          setActiveTool(resolvedTool);
        }

        const assistantMsg: ChatMessage = {
          id: createMessageId(),
          role: "assistant",
          content: replyText,
          toolId: resolvedTool,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setIsLoading(false);
      }
    },
    [isLoading, snapshot]
  );

  const handleSelectTool = useCallback(
    (toolId: ToolId) => {
      const tool = CALCULATOR_TOOLS.find((item) => item.id === toolId);
      const prompt = tool?.prompt ?? `Open the ${toolId} calculator.`;
      void sendMessage(prompt, toolId);
    },
    [sendMessage]
  );

  const handleCurrencyChange = useCallback((currency: CurrencyCode) => {
    setSnapshot((prev) => ({
      ...prev,
      currency,
    }));
  }, []);

  const handleSwitchTargetLoan = useCallback(
    (target: "education-loan" | "general-loan") => {
      setSnapshot((prev) => ({
        ...prev,
        activeLoan: target,
        costCutting: { ...prev.costCutting, targetLoan: target },
      }));
    },
    []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <div className="min-h-[100dvh] h-[100dvh] flex overflow-hidden bg-white text-[#1F1F1F]">
      {/* Collapsible / Slide-over Sidebar Rail */}
      <SidebarRail
        isOpenMobile={isSidebarOpenMobile}
        isCollapsedDesktop={isSidebarCollapsedDesktop}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
        onToggleDesktop={() => setIsSidebarCollapsedDesktop((prev) => !prev)}
        onNewChat={handleNewChat}
        onSelectTool={handleSelectTool}
        activeTool={activeTool}
        snapshot={snapshot}
        onCurrencyChange={handleCurrencyChange}
      />

      {/* Main Conversational Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Safe-area Top Header */}
        <header className="shrink-0 border-b border-[#F0F4F9] bg-white/95 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-sm sm:px-6">
          <div className="flex h-14 items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsSidebarOpenMobile(true)}
                aria-label="Open navigation menu"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#444746] transition-colors hover:bg-[#F0F4F9] active:bg-[#E9EEF6] md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2.5 px-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B57D0] text-white shadow-xs">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-semibold tracking-tight text-[#1F1F1F]">
                    FinSmart AI
                  </span>
                  <span className="hidden rounded-full bg-[#F0F4F9] px-2 py-0.5 text-[11px] font-medium text-[#444746] sm:inline-block">
                    {snapshot.currency}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              aria-label="Reset chat"
              className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-[#444746] transition-colors hover:bg-[#F0F4F9] hover:text-[#1F1F1F] active:bg-[#E9EEF6]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>New Chat</span>
            </button>
          </div>
        </header>

        {/* Scrollable Chat / Hero Area */}
        <main className="scroll-touch flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex min-h-full items-center">
              <WelcomeHero
                currency={snapshot.currency}
                seoIntro={seoIntro}
                onSelectTool={handleSelectTool}
                onSelectPrompt={(prompt) => void sendMessage(prompt)}
              />
            </div>
          ) : (
            <ChatStream
              messages={messages}
              snapshot={snapshot}
              isLoading={isLoading}
              onUpdateSnapshot={setSnapshot}
              onSwitchTargetLoan={handleSwitchTargetLoan}
            />
          )}
        </main>

        {/* Floating Bottom Prompt Bar */}
        <footer className="shrink-0 bg-gradient-to-t from-white via-white to-white/85 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="relative mx-auto max-w-[820px]">
            <ToolsDrawer
              isOpen={isToolsOpen}
              onClose={() => setIsToolsOpen(false)}
              onSelectTool={handleSelectTool}
            />

            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-1.5 rounded-full border border-[#E3E8EF] bg-[#F0F4F9] p-1.5 shadow-xs transition-colors focus-within:border-[#D3E3FD] focus-within:bg-[#E9EEF6]/60"
            >
              <button
                type="button"
                onClick={() => setIsToolsOpen((prev) => !prev)}
                aria-label="Open financial calculators"
                aria-expanded={isToolsOpen}
                className={[
                  "flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition-colors",
                  isToolsOpen
                    ? "bg-[#D3E3FD] text-[#0B57D0]"
                    : "text-[#444746] hover:bg-[#E9EEF6] active:bg-[#D3E3FD]",
                ].join(" ")}
              >
                <Plus
                  className={[
                    "h-5 w-5 transition-transform duration-150",
                    isToolsOpen ? "rotate-45" : "",
                  ].join(" ")}
                />
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  adjustTextareaHeight();
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask FinSmart AI or tap + for calculators..."
                aria-label="Message FinSmart AI"
                className="max-h-[120px] min-h-[44px] flex-1 resize-none bg-transparent py-2.5 text-base leading-6 text-[#1F1F1F] placeholder-[#444746]/80 outline-none"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-[#0B57D0] text-white transition-all hover:bg-[#0842A0] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#C4C7C5] disabled:text-white/90"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </form>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default FinSmartWorkspace;
