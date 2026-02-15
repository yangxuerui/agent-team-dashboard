import { useState } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useTeams } from '@/hooks/useTeams';
import { useTasks } from '@/hooks/useTasks';
import { useMessages } from '@/hooks/useMessages';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { StatusBar } from '@/components/layout/StatusBar';
import { MemberList } from '@/components/team/MemberList';
import { TaskBoard } from '@/components/tasks/TaskBoard';
import { TaskGraph } from '@/components/tasks/TaskGraph';
import { MessageTimeline } from '@/components/messages/MessageTimeline';
import { MessageFilter } from '@/components/messages/MessageFilter';

type Tab = 'tasks' | 'messages' | 'graph';

export default function App() {
  const { connected } = useWebSocket();
  const teams = useTeams();
  const selectedTeam = useDataStore((s) => s.selectedTeam);
  const team = teams.find((t) => t.name === selectedTeam) ?? null;
  const tasks = useTasks(selectedTeam);
  const {
    messages,
    allMessages,
    agentFilter,
    setAgentFilter,
    typeFilter,
    setTypeFilter,
  } = useMessages(selectedTeam);

  const [activeTab, setActiveTab] = useState<Tab>('tasks');

  return (
    <div className="h-screen flex bg-bg-primary text-text-primary">
      <Sidebar connected={connected} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header team={team} connected={connected} />

        {!team ? (
          <div className="flex-1 flex items-center justify-center text-text-muted">
            Select a team from the sidebar
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 p-4 gap-4">
            {/* Members section */}
            <section>
              <h2 className="text-sm font-medium text-text-secondary mb-2">
                Members
              </h2>
              <MemberList members={team.members} />
            </section>

            {/* Tab navigation */}
            <div className="flex items-center gap-1 border-b border-border-subtle">
              {(
                [
                  { key: 'tasks', label: 'Task Board' },
                  { key: 'graph', label: 'Dependencies' },
                  { key: 'messages', label: 'Messages' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3 py-2 text-sm transition-colors border-b-2 -mb-px ${
                    activeTab === tab.key
                      ? 'border-accent-blue text-accent-blue'
                      : 'border-transparent text-text-muted hover:text-text-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 min-h-0 overflow-hidden">
              {activeTab === 'tasks' && <TaskBoard tasks={tasks} />}
              {activeTab === 'graph' && <TaskGraph tasks={tasks} />}
              {activeTab === 'messages' && (
                <div className="flex flex-col h-full gap-2">
                  <MessageFilter
                    messages={allMessages}
                    agentFilter={agentFilter}
                    setAgentFilter={setAgentFilter}
                    typeFilter={typeFilter}
                    setTypeFilter={setTypeFilter}
                  />
                  <MessageTimeline messages={messages} />
                </div>
              )}
            </div>
          </div>
        )}

        <StatusBar team={team} tasks={tasks} />
      </div>
    </div>
  );
}
