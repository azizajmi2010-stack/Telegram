import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { GiveawayContest, Participant, ContestHistoryItem, AdminAuthState } from '../types';
import { rtdb, syncChannel } from '../lib/firebase';
import { ref, onValue, set } from 'firebase/database';

interface GiveawayContextType {
  currentContest: GiveawayContest;
  participants: Participant[];
  history: ContestHistoryItem[];
  adminAuth: AdminAuthState;
  activeTab: 'participant' | 'admin';
  setActiveTab: (tab: 'participant' | 'admin') => void;
  isAdminUrlMode: boolean;
  setIsAdminUrlMode: (val: boolean) => void;
  mySavedEntry: Participant | null;
  loginAdmin: (user: string, pass: string) => boolean;
  logoutAdmin: () => void;
  addParticipant: (rawUsername: string) => {
    success: boolean;
    message: string;
    participant?: Participant;
    alreadyExists?: boolean;
  };
  checkParticipant: (rawUsername: string) => Participant | null;
  startNewContest: (title?: string, prize?: string, channelName?: string) => void;
  drawWinner: () => Promise<Participant | null>;
  redrawWinner: () => Promise<Participant | null>;
  removeParticipant: (id: string) => void;
  updateContestSettings: (settings: Partial<GiveawayContest>) => void;
  clearHistory: () => void;
  addSampleParticipants: () => void;
  getShareableLink: () => string;
  getAdminLink: () => string;
}

const STORAGE_KEYS = {
  CONTEST: 'tg_giveaway_current_contest',
  PARTICIPANTS: 'tg_giveaway_participants',
  HISTORY: 'tg_giveaway_history',
  ADMIN_AUTH: 'tg_giveaway_admin_auth',
};

const DEFAULT_CONTEST: GiveawayContest = {
  id: `contest_${Date.now()}`,
  title: 'سحب تلغرام الحصري 🎁',
  prize: 'اشتراك تلغرام بريميوم + جوائز نقدية',
  channelName: '@ExooOfficial',
  status: 'active',
  createdAt: new Date().toISOString(),
  totalParticipants: 0,
  winner: null,
};

const GiveawayContext = createContext<GiveawayContextType | undefined>(undefined);

export const GiveawayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Detect if url has ?admin or #admin
  const [isAdminUrlMode, setIsAdminUrlMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.has('admin') || params.get('mode') === 'admin' || window.location.hash === '#admin';
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<'participant' | 'admin'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('admin') || params.get('mode') === 'admin' || window.location.hash === '#admin') {
        return 'admin';
      }
    }
    return 'participant';
  });

  // Load initial contest from local storage or default
  const [currentContest, setCurrentContest] = useState<GiveawayContest>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONTEST);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return DEFAULT_CONTEST;
  });

  // Load initial participants
  const [participants, setParticipants] = useState<Participant[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PARTICIPANTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return [];
  });

  // Device-level saved entry for current contest
  const [mySavedEntry, setMySavedEntry] = useState<Participant | null>(() => {
    try {
      const saved = localStorage.getItem(`tg_my_entry_${currentContest.id}`);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return null;
  });

  // Keep mySavedEntry synced with currentContest.id
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`tg_my_entry_${currentContest.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Verify if still in participants list
        const stillInList = participants.find(p => p.id === parsed.id || p.username === parsed.username);
        setMySavedEntry(stillInList || parsed);
      } else {
        setMySavedEntry(null);
      }
    } catch {
      setMySavedEntry(null);
    }
  }, [currentContest.id, participants]);

  // Load contest archive history
  const [history, setHistory] = useState<ContestHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return [];
  });

  // Admin auth state
  const [adminAuth, setAdminAuth] = useState<AdminAuthState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return { isAuthenticated: false, username: null, loginTime: null };
  });

  // Sync to localStorage
  const saveStateLocally = useCallback((
    contest: GiveawayContest,
    parts: Participant[],
    hist: ContestHistoryItem[]
  ) => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONTEST, JSON.stringify(contest));
      localStorage.setItem(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(parts));
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(hist));
    } catch (e) {
      console.warn("Storage write error", e);
    }
  }, []);

  // Broadcast change across tabs
  const broadcastChange = useCallback((
    contest: GiveawayContest,
    parts: Participant[],
    hist: ContestHistoryItem[]
  ) => {
    saveStateLocally(contest, parts, hist);
    
    // BroadcastChannel sync
    if (syncChannel) {
      syncChannel.postMessage({
        type: 'STATE_UPDATE',
        contest,
        participants: parts,
        history: hist,
        timestamp: Date.now()
      });
    }

    // Firebase RTDB sync if available
    if (rtdb) {
      try {
        const contestRef = ref(rtdb, 'giveaway_live');
        set(contestRef, {
          contest,
          participants: parts,
          updatedAt: new Date().toISOString()
        }).catch(() => {
          // Ignore RTDB permission errors gracefully
        });
      } catch {
        // Safe failover
      }
    }
  }, [saveStateLocally]);

  // Listen for BroadcastChannel updates from other tabs
  useEffect(() => {
    if (!syncChannel) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'STATE_UPDATE') {
        const { contest, participants: parts, history: hist } = event.data;
        if (contest) setCurrentContest(contest);
        if (parts) setParticipants(parts);
        if (hist) setHistory(hist);
      }
    };

    syncChannel.addEventListener('message', handleMessage);
    return () => {
      syncChannel.removeEventListener('message', handleMessage);
    };
  }, []);

  // Listen to Firebase RTDB for cloud synchronization
  useEffect(() => {
    if (!rtdb) return;

    try {
      const contestRef = ref(rtdb, 'giveaway_live');
      const unsubscribe = onValue(contestRef, (snapshot) => {
        const data = snapshot.val();
        if (data && data.contest) {
          setCurrentContest(data.contest);
          if (Array.isArray(data.participants)) {
            setParticipants(data.participants);
          }
          saveStateLocally(data.contest, data.participants || [], history);
        }
      }, (error) => {
        console.warn("Firebase RTDB listener note:", error.message);
      });

      return () => unsubscribe();
    } catch {
      // safe fallback
    }
  }, [history, saveStateLocally]);

  // Clean username helper
  const cleanUsername = (input: string): string => {
    return input.trim().replace(/^@+/, '').toLowerCase();
  };

  // Login handler
  const loginAdmin = (user: string, pass: string): boolean => {
    if (user.trim() === 'exoo' && pass.trim() === '12') {
      const authData: AdminAuthState = {
        isAuthenticated: true,
        username: 'exoo',
        loginTime: new Date().toISOString(),
      };
      setAdminAuth(authData);
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(authData));
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    const authData: AdminAuthState = {
      isAuthenticated: false,
      username: null,
      loginTime: null,
    };
    setAdminAuth(authData);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  };

  // Check if participant already entered
  const checkParticipant = (rawUsername: string): Participant | null => {
    const cleaned = cleanUsername(rawUsername);
    if (!cleaned) return null;
    return participants.find(p => p.username === cleaned) || null;
  };

  // Add participant
  const addParticipant = (rawUsername: string) => {
    const cleaned = cleanUsername(rawUsername);

    if (!cleaned) {
      return {
        success: false,
        message: 'يرجى إدخال اسم مستخدم التلغرام بشكل صحيح',
      };
    }

    if (cleaned.length < 3) {
      return {
        success: false,
        message: 'اسم المستخدم قصير جداً، يجب أن يتكون من 3 أحرف على الأقل',
      };
    }

    // Check if contest is active
    if (currentContest.status === 'paused') {
      return {
        success: false,
        message: 'استقبال المشاركات متوقف مؤقتاً من قبل المنظم',
      };
    }

    if (currentContest.status === 'completed' && currentContest.winner) {
      return {
        success: false,
        message: 'تم إعلان الفائز في هذه المسابقة بالفعل! انتظر بدء مسابقة جديدة للمشاركة.',
      };
    }

    // CHECK FOR DUPLICATION IN THE CURRENT CONTEST
    const existing = participants.find(p => p.username === cleaned);
    if (existing) {
      // Remember this entry on device too
      try {
        localStorage.setItem(`tg_my_entry_${currentContest.id}`, JSON.stringify(existing));
        setMySavedEntry(existing);
      } catch (e) {
        console.warn("Storage write error", e);
      }

      return {
        success: false,
        alreadyExists: true,
        message: `أنت مشارك بالفعل في هذا السحب باسم @${existing.username}!`,
        participant: existing,
      };
    }

    // Create new participant
    const nextTicketNumber = participants.length + 1;
    const newParticipant: Participant = {
      id: `part_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      username: cleaned,
      displayUsername: `@${cleaned}`,
      ticketNumber: nextTicketNumber,
      enteredAt: new Date().toISOString(),
      contestId: currentContest.id,
    };

    const updatedParticipants = [...participants, newParticipant];
    const updatedContest: GiveawayContest = {
      ...currentContest,
      totalParticipants: updatedParticipants.length,
    };

    setParticipants(updatedParticipants);
    setCurrentContest(updatedContest);
    broadcastChange(updatedContest, updatedParticipants, history);

    // Save on this device/browser
    try {
      localStorage.setItem(`tg_my_entry_${currentContest.id}`, JSON.stringify(newParticipant));
      setMySavedEntry(newParticipant);
    } catch (e) {
      console.warn("Storage write error", e);
    }

    return {
      success: true,
      message: `تم تسجيلك بنجاح! رقم تذكرتك هو #${nextTicketNumber}`,
      participant: newParticipant,
    };
  };

  // Start new giveaway (Resets counter & list, allows everyone to re-enter!)
  const startNewContest = (
    title = 'سحب تلغرام الحصري 🎁',
    prize = 'اشتراك بريميوم + جوائز نقدية',
    channelName = currentContest.channelName || '@ExooOfficial'
  ) => {
    // If the previous contest had a winner or participants, archive it
    let updatedHistory = [...history];
    if (currentContest.winner) {
      const historyEntry: ContestHistoryItem = {
        id: currentContest.id,
        title: currentContest.title,
        prize: currentContest.prize,
        channelName: currentContest.channelName,
        totalParticipants: participants.length,
        startedAt: currentContest.createdAt,
        completedAt: new Date().toISOString(),
        winner: currentContest.winner,
      };
      updatedHistory = [historyEntry, ...history];
      setHistory(updatedHistory);
    }

    const newContestId = `contest_${Date.now()}`;
    const newContest: GiveawayContest = {
      id: newContestId,
      title,
      prize,
      channelName,
      status: 'active',
      createdAt: new Date().toISOString(),
      totalParticipants: 0,
      winner: null,
    };

    // Reset participants completely to zero so everyone can join again
    const newParticipants: Participant[] = [];

    // Reset device saved entry for the new contest
    setMySavedEntry(null);

    setCurrentContest(newContest);
    setParticipants(newParticipants);
    broadcastChange(newContest, newParticipants, updatedHistory);
  };

  // Generate links
  const getShareableLink = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${window.location.pathname}`;
    }
    return '';
  };

  const getAdminLink = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${window.location.pathname}?admin`;
    }
    return '';
  };

  // Draw a completely random winner
  const drawWinner = async (): Promise<Participant | null> => {
    if (participants.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * participants.length);
    const chosen = participants[randomIndex];

    const winnerData = {
      id: chosen.id,
      username: chosen.username,
      displayUsername: chosen.displayUsername,
      ticketNumber: chosen.ticketNumber,
      drawnAt: new Date().toISOString(),
    };

    const updatedContest: GiveawayContest = {
      ...currentContest,
      status: 'completed',
      winner: winnerData,
    };

    setCurrentContest(updatedContest);
    broadcastChange(updatedContest, participants, history);

    return chosen;
  };

  // Re-draw winner if requested
  const redrawWinner = async (): Promise<Participant | null> => {
    return drawWinner();
  };

  // Remove individual participant
  const removeParticipant = (id: string) => {
    const filtered = participants.filter(p => p.id !== id);
    // Re-index ticket numbers nicely
    const reindexed = filtered.map((p, idx) => ({
      ...p,
      ticketNumber: idx + 1,
    }));

    const updatedContest: GiveawayContest = {
      ...currentContest,
      totalParticipants: reindexed.length,
      // If removed participant was the winner, reset winner
      winner: currentContest.winner?.id === id ? null : currentContest.winner,
      status: currentContest.winner?.id === id ? 'active' : currentContest.status,
    };

    setParticipants(reindexed);
    setCurrentContest(updatedContest);
    broadcastChange(updatedContest, reindexed, history);
  };

  // Update contest metadata
  const updateContestSettings = (settings: Partial<GiveawayContest>) => {
    const updated: GiveawayContest = {
      ...currentContest,
      ...settings,
    };
    setCurrentContest(updated);
    broadcastChange(updated, participants, history);
  };

  // Clear archive history
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    broadcastChange(currentContest, participants, []);
  };

  // Helper for quick testing / demonstration
  const addSampleParticipants = () => {
    const sampleNames = [
      'ahmed_vip', 'sara_ali', 'omar_gamer', 'fayez_99', 'noor_dev',
      'khalid_pro', 'reem_star', 'youssef_tg', 'mona_art', 'tariq_tech'
    ];

    let currentParts = [...participants];
    let addedCount = 0;

    sampleNames.forEach(name => {
      if (!currentParts.some(p => p.username === name)) {
        const nextNum = currentParts.length + 1;
        currentParts.push({
          id: `sample_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          username: name,
          displayUsername: `@${name}`,
          ticketNumber: nextNum,
          enteredAt: new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
          contestId: currentContest.id,
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      const updatedContest: GiveawayContest = {
        ...currentContest,
        totalParticipants: currentParts.length,
      };
      setParticipants(currentParts);
      setCurrentContest(updatedContest);
      broadcastChange(updatedContest, currentParts, history);
    }
  };

  return (
    <GiveawayContext.Provider
      value={{
        currentContest,
        participants,
        history,
        adminAuth,
        activeTab,
        setActiveTab,
        isAdminUrlMode,
        setIsAdminUrlMode,
        mySavedEntry,
        loginAdmin,
        logoutAdmin,
        addParticipant,
        checkParticipant,
        startNewContest,
        drawWinner,
        redrawWinner,
        removeParticipant,
        updateContestSettings,
        clearHistory,
        addSampleParticipants,
        getShareableLink,
        getAdminLink,
      }}
    >
      {children}
    </GiveawayContext.Provider>
  );
};

export const useGiveaway = () => {
  const context = useContext(GiveawayContext);
  if (!context) {
    throw new Error('useGiveaway must be used within a GiveawayProvider');
  }
  return context;
};
