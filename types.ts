
export type GroupType = 'INGE' | 'GEST';

export type Track = 'Standard track' | 'Engagement track';

export interface Vote {
  groupName: string;
  groupType: GroupType;
  track: Track;
  timestamp: string;
}

export interface Stats {
  inge: {
    standard: number;
    engagement: number;
  };
  gest: {
    standard: number;
    engagement: number;
  };
}
