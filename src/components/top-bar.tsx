import { Bot, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface TopBarProps {
  isAdminMode: boolean;
  setIsAdminMode: (value: boolean) => void;
  isVoiceMode: boolean;
  setIsVoiceMode: (value: boolean) => void;
  currentModel: 'openai' | 'anthropic' | 'gemini';
  onOpenSettings: () => void;
}

export function TopBar({
  isAdminMode,
  setIsAdminMode,
  isVoiceMode,
  setIsVoiceMode,
  currentModel,
  onOpenSettings,
}: TopBarProps) {
  const modelNames = {
    openai: 'OpenAI GPT',
    anthropic: 'Anthropic Claude',
    gemini: 'Google Gemini',
  };

  return (
    <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card">
      <div className="flex items-center gap-3">
        <Bot className="w-7 h-7 text-primary" data-testid="icon-logo" />
        <h1 className="text-xl font-semibold" data-testid="text-title">
          AI-ассистент ZAP
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground" data-testid="text-current-model">
            {modelNames[currentModel]}
          </span>
          <Button
            size="icon"
            variant="ghost"
            onClick={onOpenSettings}
            data-testid="button-settings"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex items-center gap-2 border-l border-border pl-6">
          <Label htmlFor="voice-mode" className="text-sm cursor-pointer" data-testid="label-voice-mode">
            {isVoiceMode ? 'Голос' : 'Текст'}
          </Label>
          <Switch
            id="voice-mode"
            checked={isVoiceMode}
            onCheckedChange={setIsVoiceMode}
            data-testid="switch-voice-mode"
          />
        </div>

        <div className="flex items-center gap-2 border-l border-border pl-6">
          <Label htmlFor="admin-mode" className="text-sm cursor-pointer" data-testid="label-admin-mode">
            Админ
          </Label>
          <Switch
            id="admin-mode"
            checked={isAdminMode}
            onCheckedChange={setIsAdminMode}
            data-testid="switch-admin-mode"
          />
          {isAdminMode && (
            <span className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary font-medium" data-testid="badge-admin">
              Режим администратора
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
