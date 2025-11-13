import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function useWebSocket() {
  const queryClient = useQueryClient();
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host; // Already includes port in Replit
    const wsUrl = `${protocol}//${host}/ws`;

    console.log('Подключение к WebSocket:', wsUrl);

    try {
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('✅ WebSocket подключен успешно к', wsUrl);
      };

      ws.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'new_message':
              // Invalidate messages to trigger refetch
              queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
              break;
            case 'new_log':
              // Invalidate process logs to trigger refetch
              queryClient.invalidateQueries({ queryKey: ['/api/process-logs'] });
              break;
            default:
              console.log('Неизвестный тип сообщения:', message.type);
          }
        } catch (error) {
          console.error('Ошибка парсинга WebSocket сообщения:', error);
        }
      };

      ws.current.onerror = (error) => {
        console.error('❌ WebSocket ошибка:', error);
      };

      ws.current.onclose = (event) => {
        console.log('WebSocket отключен. Code:', event.code, 'Reason:', event.reason);
      };
    } catch (error) {
      console.error('❌ Ошибка создания WebSocket:', error, 'URL был:', wsUrl);
    }

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [queryClient]);

  return ws.current;
}
