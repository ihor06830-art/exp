import { useState } from "react";
import { TopBar } from "@/components/top-bar";
import { ControlPanel } from "@/components/control-panel";
import { AIResponseTerminal } from "@/components/ai-response-terminal";
import { QuestionInputTerminal } from "@/components/question-input-terminal";
import { ProcessMonitorTerminal } from "@/components/process-monitor-terminal";
import { CommandLineTerminal } from "@/components/command-line-terminal";
import { AISettingsModal } from "@/components/ai-settings-modal";
import { useWebSocket } from "@/hooks/use-websocket";

export default function Dashboard() {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentModel, setCurrentModel] = useState<'openai' | 'anthropic' | 'gemini'>('gemini');
  const [isRunning, setIsRunning] = useState(false);

  // Connect to WebSocket for real-time updates
  useWebSocket();

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <TopBar
        isAdminMode={isAdminMode}
        setIsAdminMode={setIsAdminMode}
        isVoiceMode={isVoiceMode}
        setIsVoiceMode={setIsVoiceMode}
        currentModel={currentModel}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <ControlPanel
        isAdminMode={isAdminMode}
        isVoiceMode={isVoiceMode}
        isRunning={isRunning}
        setIsRunning={setIsRunning}
      />

      <div className="flex-1 grid grid-cols-3 gap-4 p-4 overflow-hidden">
        <div className="col-span-1 flex flex-col gap-4 overflow-hidden">
          <CommandLineTerminal isAdminMode={isAdminMode} />
          <QuestionInputTerminal isVoiceMode={isVoiceMode} />
        </div>

        <div className="col-span-2 flex flex-col gap-4 overflow-hidden">
          <AIResponseTerminal currentModel={currentModel} isRunning={isRunning} />
          <ProcessMonitorTerminal />
        </div>
      </div>

      <AISettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentModel={currentModel}
        setCurrentModel={setCurrentModel}
      />
    </div>
  );
}
