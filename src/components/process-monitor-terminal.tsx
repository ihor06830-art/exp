import { useQuery } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, CheckCircle2, AlertCircle, Info, XCircle } from "lucide-react";
import type { ProcessLog } from "@shared/schema";

export function ProcessMonitorTerminal() {
  const { data: logs, isLoading } = useQuery<ProcessLog[]>({
    queryKey: ['/api/process-logs'],
    refetchInterval: 1000,
  });

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'warning':
        return 'text-yellow-400';
      default:
        return 'text-blue-400';
    }
  };

  return (
    <div className="flex-1 flex flex-col border border-border rounded-lg bg-card overflow-hidden min-h-[300px]">
      <div className="h-12 flex items-center justify-between px-4 border-b border-card-border bg-card">
        <h3 className="text-lg font-semibold flex items-center gap-2" data-testid="text-terminal-title-monitor">
          <Activity className="w-5 h-5 text-primary" />
          Мониторинг процессов
        </h3>
        <span className="text-xs text-muted-foreground" data-testid="text-log-count">
          {logs?.length || 0} записей
        </span>
      </div>

      <ScrollArea className="flex-1 p-4" data-testid="scroll-process-logs">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        ) : logs && logs.length > 0 ? (
          <div className="space-y-1 font-mono text-sm">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-3 py-1 hover-elevate px-2 rounded-md"
                data-testid={`log-${log.id}`}
              >
                <span className="text-xs text-muted-foreground min-w-[80px]" data-testid={`text-time-${log.id}`}>
                  {new Date(log.timestamp).toLocaleTimeString('ru-RU')}
                </span>
                <div className="flex-shrink-0 mt-0.5">
                  {getSeverityIcon(log.severity)}
                </div>
                <span className={`font-medium min-w-[120px] ${getSeverityColor(log.severity)}`} data-testid={`text-process-${log.id}`}>
                  {log.processName}
                </span>
                <span className="flex-1 text-foreground" data-testid={`text-message-${log.id}`}>
                  {log.message}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-md ${
                  log.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                  log.status === 'error' ? 'bg-red-500/10 text-red-400' :
                  'bg-blue-500/10 text-blue-400'
                }`} data-testid={`badge-status-${log.id}`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground" data-testid="text-empty-logs">
            <div className="text-center">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Логи процессов появятся здесь</p>
              <p className="text-xs mt-1">Запустите ассистента для начала мониторинга</p>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
