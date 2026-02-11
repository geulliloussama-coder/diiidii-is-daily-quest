
export type TaskStatus = 'pending' | 'completed' | 'missed';

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  startTime: string; // HH:mm format
  endTime: string;   // HH:mm format
}

export interface UserProgress {
  completedTaskIds: string[];
  notifiedTaskIds: string[];
  servedPenaltyTaskIds: string[];
  penaltyEndTime: number | null; // Timestamp for when current penalty ends
  penaltyStartedAt: number | null; // Timestamp for when they clicked "Start Punishment"
  currentPenaltyTask: string | null; // The random task assigned
  lastResetDate: string; // YYYY-MM-DD
}
