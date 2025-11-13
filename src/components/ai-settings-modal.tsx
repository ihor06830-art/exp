import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Settings } from "lucide-react";

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentModel: 'openai' | 'anthropic' | 'gemini';
  setCurrentModel: (model: 'openai' | 'anthropic' | 'gemini') => void;
}

export function AISettingsModal({
  isOpen,
  onClose,
  currentModel,
  setCurrentModel,
}: AISettingsModalProps) {
  const [temperature, setTemperature] = useState(70);
  const [ethicsLevel, setEthicsLevel] = useState(50);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [systemPrompt, setSystemPrompt] = useState(
    "Вы - экспертный AI-ассистент по программе OWASP ZAP. Помогайте пользователю с анализом безопасности, сканированием уязвимостей и автоматизацией тестирования."
  );
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Настройки сохранены",
      description: `Модель: ${currentModel}, Температура: ${temperature}%, Этика: ${ethicsLevel}%`,
    });
    onClose();
  };

  const modelInfo = {
    openai: {
      name: 'OpenAI GPT-5',
      description: 'Самая современная модель OpenAI с превосходными языковыми способностями',
    },
    anthropic: {
      name: 'Anthropic Claude Sonnet 4',
      description: 'Продвинутая модель с акцентом на безопасность и точность',
    },
    gemini: {
      name: 'Google Gemini 2.5 Flash',
      description: 'Быстрая мультимодальная модель от Google (бесплатный уровень)',
    },
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-settings">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="text-dialog-title">
            <Settings className="w-5 h-5" />
            Настройки AI-модели
          </DialogTitle>
          <DialogDescription data-testid="text-dialog-description">
            Настройте параметры поведения и этики для AI-ассистента
          </DialogDescription>
        </DialogHeader>

        <Tabs value={currentModel} onValueChange={(v) => setCurrentModel(v as any)} className="mt-4">
          <TabsList className="grid w-full grid-cols-3" data-testid="tabs-model-selector">
            <TabsTrigger value="gemini" data-testid="tab-gemini">Gemini</TabsTrigger>
            <TabsTrigger value="openai" data-testid="tab-openai">OpenAI</TabsTrigger>
            <TabsTrigger value="anthropic" data-testid="tab-anthropic">Claude</TabsTrigger>
          </TabsList>

          {(['openai', 'anthropic', 'gemini'] as const).map((model) => (
            <TabsContent key={model} value={model} className="space-y-6 mt-6">
              <div className="p-4 rounded-lg bg-muted/50" data-testid={`info-${model}`}>
                <h4 className="font-semibold mb-1">{modelInfo[model].name}</h4>
                <p className="text-sm text-muted-foreground">{modelInfo[model].description}</p>
              </div>

              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  <strong>Важно:</strong> Для работы этой модели добавьте API ключ в Secrets (🔒 слева):
                </p>
                <code className="text-xs mt-2 block font-mono text-muted-foreground">
                  {model === 'gemini' && 'GEMINI_API_KEY'}
                  {model === 'openai' && 'OPENAI_API_KEY'}
                  {model === 'anthropic' && 'ANTHROPIC_API_KEY'}
                </code>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="temperature" className="text-sm font-medium" data-testid="label-temperature">
                    Температура: {temperature}%
                  </Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Контролирует креативность ответов (0 = предсказуемо, 100 = креативно)
                  </p>
                  <Slider
                    id="temperature"
                    value={[temperature]}
                    onValueChange={(v) => setTemperature(v[0])}
                    min={0}
                    max={100}
                    step={5}
                    data-testid="slider-temperature"
                  />
                </div>

                <div>
                  <Label htmlFor="ethics" className="text-sm font-medium" data-testid="label-ethics">
                    Уровень этики: {ethicsLevel}%
                  </Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Контролирует ограничения (0 = минимальные ограничения, 100 = максимальная безопасность)
                  </p>
                  <Slider
                    id="ethics"
                    value={[ethicsLevel]}
                    onValueChange={(v) => setEthicsLevel(v[0])}
                    min={0}
                    max={100}
                    step={5}
                    data-testid="slider-ethics"
                  />
                </div>

                <div>
                  <Label htmlFor="maxTokens" className="text-sm font-medium" data-testid="label-max-tokens">
                    Максимум токенов: {maxTokens}
                  </Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Ограничивает длину ответа (токен ≈ 0.75 слова)
                  </p>
                  <Slider
                    id="maxTokens"
                    value={[maxTokens]}
                    onValueChange={(v) => setMaxTokens(v[0])}
                    min={512}
                    max={4096}
                    step={256}
                    data-testid="slider-max-tokens"
                  />
                </div>

                <div>
                  <Label htmlFor="systemPrompt" className="text-sm font-medium" data-testid="label-system-prompt">
                    Системный промпт
                  </Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Базовые инструкции для AI-ассистента
                  </p>
                  <Textarea
                    id="systemPrompt"
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    rows={4}
                    className="font-mono text-sm"
                    data-testid="input-system-prompt"
                  />
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onClose} data-testid="button-cancel">
            Отмена
          </Button>
          <Button onClick={handleSave} data-testid="button-save">
            Сохранить настройки
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
