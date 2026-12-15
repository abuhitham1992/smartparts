import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Bot, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page";
import { useI18n } from "@/lib/i18n";
import { smartSearch } from "@/lib/mock-data";

export const Route = createFileRoute("/_access/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant — Smart Spare Parts" },
      { name: "description", content: "Chat with the spare parts assistant." },
      { property: "og:title", content: "AI Assistant — Smart Spare Parts" },
      { property: "og:description", content: "Chat with the spare parts assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

type Msg = { role: "user" | "bot"; text: string };

import { useInventory } from "@/lib/inventory-state";

function AssistantPage() {
  const { parts } = useInventory();
  const { t, lang } = useI18n();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const send = (e: FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    // Demo responder; replace with an AI endpoint call.
    const hits = smartSearch(q, parts)
      .slice(0, 3)
      .map(
        (r) =>
          `• ${r.part.code} — ${lang === "ar" ? r.part.nameAr : r.part.nameEn} (${r.part.qty})`,
      );
    setMsgs((m) => [
      ...m,
      { role: "user", text: q },
      { role: "bot", text: hits.length ? `${t("chatDemo")}\n${hits.join("\n")}` : t("noResults") },
    ]);
    setInput("");
  };
  const all: Msg[] = [{ role: "bot", text: t("chatWelcome") }, ...msgs];
  return (
    <div className="mx-auto flex h-[calc(100dvh-7.5rem)] max-w-3xl flex-col">
      <PageHeader title="navAssistant" />
      <p className="mb-2 text-xs text-muted-foreground">{t("demoAssistant")}</p>
      <Card className="flex min-h-0 flex-1 flex-col p-0">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {all.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
              {m.role === "bot" && (
                <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Bot className="size-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] whitespace-pre-line rounded-lg px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2 border-t p-3">
          <Input
            aria-label={t("chatPlaceholder")}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chatPlaceholder")}
          />
          <Button type="submit" size="icon" aria-label={t("send")}>
            <Send className="size-4 rtl:-scale-x-100" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
