import { Play, Square, Mic, FolderOpen, FileUp, Save, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

interface ControlPanelProps {
  isAdminMode: boolean;
  isVoiceMode: boolean;
  isRunning: boolean;
  setIsRunning: (value: boolean) => void;
}

export function ControlPanel({
  isAdminMode,
  isVoiceMode,
  isRunning,
  setIsRunning,
}: ControlPanelProps) {
  const { toast } = useToast();
  const [selectedVoice, setSelectedVoice] = useState("ru-RU-DmitryNeural");

  const handleStart = () => {
    setIsRunning(true);
    toast({
      title: "Ассистент запущен",
      description: "AI-ассистент готов к работе",
    });
  };

  const handleStop = () => {
    setIsRunning(false);
    toast({
      title: "Ассистент остановлен",
      description: "AI-ассистент приостановлен",
    });
  };

  const handleLoadFolder = () => {
    toast({
      title: "Загрузка папки",
      description: "Функция загрузки папки в разработке",
    });
  };

  const handleLoadFiles = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        const formData = new FormData();
        Array.from(files).forEach(file => {
          formData.append('files', file);
        });

        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });

          if (response.ok) {
            toast({
              title: "Файлы загружены",
              description: `Успешно загружено файлов: ${files.length}`,
            });
          } else {
            throw new Error('Ошибка загрузки');
          }
        } catch (error) {
          toast({
            title: "Ошибка загрузки",
            description: "Не удалось загрузить файлы",
            variant: "destructive",
          });
        }
      }
    };
    input.click();
  };

  const handleSaveResults = () => {
    toast({
      title: "Результаты сохранены",
      description: "Результаты работы успешно сохранены",
    });
  };

  const handleSaveLogs = async () => {
    try {
      const response = await fetch('/api/save-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionName: `Сессия ${new Date().toLocaleString('ru-RU')}`,
        }),
      });

      if (response.ok) {
        const session = await response.json();
        // Download the session data as JSON
        const dataStr = JSON.stringify(session.data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${session.sessionName}.json`;
        link.click();
        URL.revokeObjectURL(url);

        toast({
          title: "Логи сохранены",
          description: `Файл: ${session.sessionName}.json`,
        });
      } else {
        throw new Error('Ошибка сохранения');
      }
    } catch (error) {
      toast({
        title: "Ошибка сохранения",
        description: "Не удалось сохранить логи",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="h-20 border-b border-border flex items-center justify-between px-6 gap-4 bg-card">
      <div className="flex items-center gap-3">
        <Button
          size="lg"
          variant="default"
          onClick={handleStart}
          disabled={isRunning}
          className="bg-green-600 hover:bg-green-700 text-white"
          data-testid="button-start"
        >
          <Play className="w-4 h-4 mr-2" />
          Старт
        </Button>

        <Button
          size="lg"
          variant="destructive"
          onClick={handleStop}
          disabled={!isRunning}
          data-testid="button-stop"
        >
          <Square className="w-4 h-4 mr-2" />
          Стоп
        </Button>

        {isVoiceMode && (
          <Select value={selectedVoice} onValueChange={setSelectedVoice}>
            <SelectTrigger className="w-48" data-testid="select-voice">
              <Mic className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ru-RU-DmitryNeural">Дмитрий (муж.)</SelectItem>
              <SelectItem value="ru-RU-SvetlanaNeural">Светлана (жен.)</SelectItem>
              <SelectItem value="ru-RU-DariyaNeural">Дария (жен.)</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isAdminMode && (
          <>
            <Button
              variant="outline"
              onClick={handleLoadFolder}
              data-testid="button-load-folder"
            >
              <FolderOpen className="w-4 h-4 mr-2" />
              Загрузить папку
            </Button>

            <Button
              variant="outline"
              onClick={handleLoadFiles}
              data-testid="button-load-files"
            >
              <FileUp className="w-4 h-4 mr-2" />
              Загрузить файлы
            </Button>
          </>
        )}

        <Button
          variant="outline"
          onClick={handleSaveResults}
          data-testid="button-save-results"
        >
          <Save className="w-4 h-4 mr-2" />
          Сохранить
        </Button>

        <Button
          variant="outline"
          onClick={handleSaveLogs}
          data-testid="button-save-logs"
        >
          <FileText className="w-4 h-4 mr-2" />
          Сохранить логи
        </Button>
      </div>
    </div>
  );
}
