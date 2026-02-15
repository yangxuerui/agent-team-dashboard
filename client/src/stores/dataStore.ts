import { create } from 'zustand';
import type { TeamOverview, Task, ParsedMessage } from '@agent-dash/shared';

interface DataState {
  teams: TeamOverview[];
  tasks: Record<string, Task[]>;
  messages: Record<string, ParsedMessage[]>;
  selectedTeam: string | null;
  wsConnected: boolean;

  setTeams: (teams: TeamOverview[]) => void;
  updateTeam: (team: TeamOverview) => void;
  setTasks: (teamName: string, tasks: Task[]) => void;
  addTask: (teamName: string, task: Task) => void;
  updateTask: (teamName: string, task: Task) => void;
  setMessages: (teamName: string, messages: ParsedMessage[]) => void;
  addMessage: (teamName: string, message: ParsedMessage) => void;
  setSelectedTeam: (name: string | null) => void;
  setWsConnected: (connected: boolean) => void;
}

export const useDataStore = create<DataState>((set) => ({
  teams: [],
  tasks: {},
  messages: {},
  selectedTeam: null,
  wsConnected: false,

  setTeams: (teams) => set({ teams }),

  updateTeam: (team) =>
    set((state) => ({
      teams: state.teams.some((t) => t.name === team.name)
        ? state.teams.map((t) => (t.name === team.name ? team : t))
        : [...state.teams, team],
    })),

  setTasks: (teamName, tasks) =>
    set((state) => ({
      tasks: { ...state.tasks, [teamName]: tasks },
    })),

  addTask: (teamName, task) =>
    set((state) => ({
      tasks: {
        ...state.tasks,
        [teamName]: [...(state.tasks[teamName] ?? []), task],
      },
    })),

  updateTask: (teamName, task) =>
    set((state) => ({
      tasks: {
        ...state.tasks,
        [teamName]: (state.tasks[teamName] ?? []).some((t) => t.id === task.id)
          ? (state.tasks[teamName] ?? []).map((t) =>
              t.id === task.id ? task : t
            )
          : [...(state.tasks[teamName] ?? []), task],
      },
    })),

  setMessages: (teamName, messages) =>
    set((state) => ({
      messages: { ...state.messages, [teamName]: messages },
    })),

  addMessage: (teamName, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [teamName]: [...(state.messages[teamName] ?? []), message],
      },
    })),

  setSelectedTeam: (name) => set({ selectedTeam: name }),

  setWsConnected: (connected) => set({ wsConnected: connected }),
}));
