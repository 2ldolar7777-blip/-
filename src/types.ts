export type AgentPersona = 'system_admin' | 'software_architect' | 'stem_solver' | 'media_utility' | 'general_orchestrator';

export type IntentType = 
  | 'system_command'
  | 'code_generation'
  | 'code_execution'
  | 'math_calculation'
  | 'media_transform'
  | 'project_planning'
  | 'memory_query'
  | 'task_schedule'
  | 'screen_ocr'
  | 'chat_response';

export interface AgentStep {
  id: string;
  thought: string;
  action: string;
  actionInput: Record<string, any>;
  observation?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'retrying';
  errorFeedback?: string;
  durationMs?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'saqr' | 'system';
  text: string;
  timestamp: string;
  intent?: IntentType;
  persona?: AgentPersona;
  steps?: AgentStep[];
  structuredOutput?: Record<string, any>;
  codeSnippet?: {
    language: string;
    code: string;
    filename?: string;
    output?: string;
    hasError?: boolean;
    fixedCode?: string;
  };
  audioBase64?: string;
  memoryContextUsed?: string[];
}

export interface SystemHealthMetrics {
  cpuUsage: number;
  ramUsagePercent: number;
  ramUsedMb: number;
  ramTotalMb: number;
  diskUsagePercent: number;
  isThrottling: boolean;
  activeProcesses: number;
  lastRemediation?: string;
  uptimeSeconds: number;
}

export interface SkillDefinition {
  id: string;
  name: string;
  category: 'system' | 'developer' | 'math' | 'media' | 'planner' | 'dynamic';
  description: string;
  code: string;
  inputs: Array<{ name: string; type: string; description: string; default?: any }>;
  isDynamic?: boolean;
  enabled: boolean;
}

export interface ScheduledTask {
  id: string;
  title: string;
  scheduleType: 'interval' | 'cron' | 'once';
  expression: string; // e.g. "every 60s", "12:00 PM", "in 1 hour"
  targetAction: string;
  status: 'active' | 'paused' | 'completed';
  lastRun?: string;
  nextRun?: string;
}

export interface MemoryItem {
  id: string;
  key: string;
  content: string;
  category: 'preference' | 'project' | 'command_log' | 'snippet';
  timestamp: string;
  relevanceScore?: number;
}

export interface PhoneBridgeMessage {
  id: string;
  deviceId: string;
  deviceName: string;
  timestamp: string;
  type: 'voice' | 'text' | 'status_sync';
  payload: string;
  status: 'received' | 'processing' | 'replied';
}
