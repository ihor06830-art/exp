import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Mic, MicOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { InsertMessage } from "@shared/schema";

interface QuestionInputTerminalProps {
  isVoiceMode: boolean;
}

export function QuestionInputTerminal({ isVoiceMode }: QuestionInputTerminalProps) {
  const [question, setQuestion] = useState("");
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendMessageMutation = useMutation({
    mutationFn: async (message: InsertMessage) => {
      return await apiRequest("POST", "/api/messages", message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      setQuestion("");
      toast({
        title: "Вопрос отправлен",
        description: "AI-ассистент обрабатывает ваш запрос",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить вопрос",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (question.trim()) {
      sendMessageMutation.mutate({
        role: 'user',
        content: question.trim(),
        configId: null,
      });
    }
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast({
        title: "Голосовой ввод недоступен",
        description: "Ваш браузер не поддерживает распознавание речи",
        variant: "destructive",
      });
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'ru-RU';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      toast({
        title: "Слушаю...",
        description: "Говорите ваш вопрос",
      });
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast({
        title: "Ошибка распознавания",
        description: "Не удалось распознать речь",
        variant: "destructive",
      });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="flex-1 flex flex-col border border-border rounded-lg bg-card overflow-hidden min-h-[300px]">
      <div className="h-12 flex items-center justify-between px-4 border-b border-card-border bg-card">
        <h3 className="text-lg font-semibold" data-testid="text-terminal-title-input">
          Ввод задач
        </h3>
        {isVoiceMode && (
          <Button
            size="sm"
            variant={isListening ? "destructive" : "outline"}
            onClick={handleVoiceInput}
            disabled={sendMessageMutation.isPending}
            data-testid="button-voice-input"
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 mr-2" />
                Остановить
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 mr-2" />
                Голосовой ввод
              </>
            )}
          </Button>
        )}
      </div>

      <div className="flex-1 p-4 flex flex-col gap-3">
        <Textarea
          placeholder="Введите ваш вопрос или задачу для AI-ассистента..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="flex-1 resize-none font-mono text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleSend();
            }
          }}
          data-testid="input-question"
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground" data-testid="text-shortcut-hint">
            Ctrl + Enter для отправки
          </span>
          <Button
            onClick={handleSend}
            disabled={!question.trim() || sendMessageMutation.isPending}
            data-testid="button-send"
          >
            <Send className="w-4 h-4 mr-2" />
            Отправить
          </Button>
        </div>
      </div>
    </div>
  );
}
