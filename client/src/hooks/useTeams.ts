import { useEffect } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { fetchTeams } from '@/lib/api';

export function useTeams() {
  const teams = useDataStore((s) => s.teams);
  const setTeams = useDataStore((s) => s.setTeams);

  useEffect(() => {
    fetchTeams()
      .then(setTeams)
      .catch(() => {
        // WebSocket snapshot will populate teams
      });
  }, [setTeams]);

  return teams;
}
