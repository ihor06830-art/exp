import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal as TerminalIcon, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CommandLineTerminalProps {
  isAdminMode: boolean;
}

interface CommandHistory {
  command: string;
  output: string;
  timestamp: Date;
}

export function CommandLineTerminal({ isAdminMode }: CommandLineTerminalProps) {
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<CommandHistory[]>([]);
  const { toast } = useToast();

  const executeCommand = () => {
    if (!command.trim()) return;

    if (!isAdminMode) {
      toast({
        title: "Доступ запрещен",
        description: "Командная строка доступна только в режиме администратора",
        variant: "destructive",
      });
      return;
    }

    const newEntry: CommandHistory = {
      command: command.trim(),
      output: `Выполнение команды: ${command.trim()}\nРежим эмуляции. Для реальной интеграции с ZAP требуется настройка API.`,
      timestamp: new Date(),
    };

    setHistory([...history, newEntry]);
    setCommand("");

    toast({
      title: "Команда выполнена",
      description: command.trim(),
    });
  };

  return (
    <div className="flex-1 flex flex-col border border-border rounded-lg bg-card overflow-hidden min-h-[300px]">
      <div className="h-12 flex items-center justify-between px-4 border-b border-card-border bg-card">
        <h3 className="text-lg font-semibold flex items-center gap-2" data-testid="text-terminal-title-command">
          <TerminalIcon className="w-5 h-5 text-primary" />
          Командная строка
        </h3>
        {!isAdminMode && (
          <span className="text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground" data-testid="badge-locked">
            Требуется режим администратора
          </span>
        )}
      </div>

      <ScrollArea className="flex-1 p-4 font-mono text-sm" data-testid="scroll-command-history">
        {history.length > 0 ? (
          <div className="space-y-3">
            {history.map((entry, index) => (
              <div key={index} className="space-y-1" data-testid={`command-entry-${index}`}>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground" data-testid={`text-time-${index}`}>
                    {entry.timestamp.toLocaleTimeString('ru-RU')}
                  </span>
                  <span className="text-primary" data-testid={`text-command-${index}`}>
                    $ {entry.command}
                  </span>
                </div>
                <div className="pl-4 text-muted-foreground whitespace-pre-wrap" data-testid={`text-output-${index}`}>
                  {entry.output}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground" data-testid="text-empty-commands">
            <div className="text-center">
              <TerminalIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">История команд пуста</p>
              <p className="text-xs mt-1">
                {isAdminMode ? 'Введите команду ниже' : 'Включите режим администратора'}
              </p>
            </div>
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t border-card-border bg-card">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-mono">$</span>
            <Input
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  executeCommand();
                }
              }}
              placeholder={isAdminMode ? "Введите команду..." : "Требуется режим администратора"}
              className="pl-7 font-mono"
              disabled={!isAdminMode}
              data-testid="input-command"
            />
          </div>
          <Button
            onClick={executeCommand}
            disabled={!isAdminMode || !command.trim()}
            data-testid="button-execute"
          >
            <Play className="w-4 h-4 mr-2" />
            Выполнить
          </Button>
        </div>
      </div>
    </div>
  );
}
