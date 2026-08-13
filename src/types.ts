export interface Participant {
  id: string;
  username: string; // cleaned username e.g. "john_doe"
  displayUsername: string; // e.g. "@john_doe"
  ticketNumber: number;
  enteredAt: string; // ISO string
  contestId: string;
}

export interface GiveawayContest {
  id: string;
  title: string;
  prize: string;
  channelName: string;
  status: 'active' | 'drawing' | 'completed' | 'paused';
  createdAt: string;
  totalParticipants: number;
  winner?: {
    id: string;
    username: string;
    displayUsername: string;
    ticketNumber: number;
    drawnAt: string;
  } | null;
}

export interface ContestHistoryItem {
  id: string;
  title: string;
  prize: string;
  channelName: string;
  totalParticipants: number;
  startedAt: string;
  completedAt: string;
  winner: {
    username: string;
    displayUsername: string;
    ticketNumber: number;
    drawnAt: string;
  };
}

export interface AdminAuthState {
  isAuthenticated: boolean;
  username: string | null;
  loginTime: string | null;
}
