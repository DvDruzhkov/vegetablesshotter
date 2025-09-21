export interface Room {
  name: string;
  style: { [key: string]: string };
  level: number;
  doors?: { wall: 'North' | 'South' | 'East' | 'West'; position: number }[];
  staircase?: 'up' | 'down';
}
