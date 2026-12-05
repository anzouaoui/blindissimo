export const MAX_MATCH_PLAYERS = 8;

export function hasOpenSeat(playerCount: number): boolean {
  return Number.isInteger(playerCount) && playerCount >= 0 && playerCount < MAX_MATCH_PLAYERS;
}
