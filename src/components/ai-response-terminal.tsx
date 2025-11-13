import { useQuery } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, User } from "lucide-react";
import type { Message } from "@shared/schema";

interface AIResponseTerminalProps {
  currentModel: 'openai' | 'anthropic' | 'gemini';
  isRunning: boolean;
}

export function AIResponseTerminal({ currentModel, isRunning }: AIResponseTerminalProps) {
  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ['/api/messages'],
    refetchInterval: isRunning ? 2000 : false,
  });

  return (
    <div className="flex-1 flex flex-col border border-border rounded-lg bg-card overflow-hidden min-h-0">
      <div className="h-12 flex items-center justify-between px-4 border-b border-card-border bg-card">
        <h3 className="text-lg font-semibold flex items-center gap-2" data-testid="text-terminal-title-ai">
          <Bot className="w-5 h-5 text-primary" />
          Ответы AI-ассистента
        </h3>
        <div className="flex items-center gap-2">
          {isRunning && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" data-testid="indicator-running"></div>
              <span className="text-xs text-muted-foreground" data-testid="text-status-running">Активен</span>
            </div>
          )}
          <span className="text-xs text-muted-foreground" data-testid="text-message-count">
            {messages?.length || 0} сообщений
          </span>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6" data-testid="scroll-ai-messages">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className="flex gap-3"
                data-testid={`message-${message.role}-${message.id}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === 'assistant' ? 'bg-primary/10 text-primary' : 'bg-accent'
                }`}>
                  {message.role === 'assistant' ? (
                    <Bot className="w-4 h-4" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium" data-testid={`text-role-${message.id}`}>
                      {message.role === 'assistant' ? 'AI-ассистент' : 'Вы'}
                    </span>
                    <span className="text-xs text-muted-foreground" data-testid={`text-timestamp-${message.id}`}>
                      {new Date(message.timestamp).toLocaleTimeString('ru-RU')}
                    </span>
                  </div>
                  <div
                    className="font-mono text-sm leading-relaxed whitespace-pre-wrap"
                    data-testid={`text-content-${message.id}`}
                  >
                    {message.content}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground" data-testid="text-empty-messages">
            <div className="text-center">
              <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Начните диалог с AI-ассистентом</p>
              <p className="text-xs mt-1">Введите вопрос в терминале ввода</p>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
