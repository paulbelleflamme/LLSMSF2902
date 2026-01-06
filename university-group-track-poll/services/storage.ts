
import { Vote } from '../types';

const STORAGE_KEY = 'poll_results_v1';

export const storage = {
  getVotes: (): Vote[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveVote: (vote: Vote): void => {
    // In a real app, this would be an API POST call
    const votes = storage.getVotes();
    // Double check uniqueness (server-side in reality)
    if (votes.some(v => v.groupName === vote.groupName)) {
      throw new Error('This group has already submitted a choice.');
    }
    votes.push(vote);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(votes));
  },

  hasVoted: (groupName: string): boolean => {
    const votes = storage.getVotes();
    return votes.some(v => v.groupName === groupName);
  },

  clearAll: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  }
};
