import axios from "axios";

// --- Bagian Interface ---
const API_KEY = "78034b8350ea4b3aa83a2877ffc25e2c"; // Updated Key

export interface Team {
  id: number;
  name: string;
  crest?: string;
  tla?: string;
  shortName?: string;
}
export interface Score {
  fullTime: { home: number | null; away: number | null };
}
export interface Competition {
  id: number;
  name: string;
  emblem?: string;
}

// ---------------------------------------------------
// INTERFACE MATCH DENGAN TAMBAHAN cardBackground
// ---------------------------------------------------
export interface Match {
  id: number;
  utcDate: string;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
  status: string;
  competition?: Competition;
  stadium?: string;
  attendance?: number;
  referees?: { name: string }[];
  cardBackground?: string;
}

export interface StandingTable {
  position: number;
  team: Team;
  playedGames: number;
  form: string | null;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface StandingsResponse {
  filters: any;
  competition: Competition;
  season: any;
  standings: {
    stage: string;
    type: string;
    group: string | null;
    table: StandingTable[];
  }[];
}
// ---------------------------------------------------

// ---- FUNGSI API (REAL) ----

/**
 * Ambil daftar pertandingan (REAL API)
 */
export const getTodayMatches = async (): Promise<Match[]> => {
  try {
    // Note: Free tier might be limited, but switching key helps.
    const response = await axios.get(
      `https://api.football-data.org/v4/matches`,
      { headers: { "X-Auth-Token": API_KEY } }
    );
    return response.data.matches || [];
  } catch (error: any) {
    console.error("Error fetching matches:", error.response?.data?.message || error.message);
    throw new Error(error.response?.data?.message || "Failed to fetch matches");
  }
};

/**
 * Ambil detail pertandingan berdasarkan ID (REAL API)
 */
export const getMatchById = async (id: number): Promise<Match> => {
  try {
    const response = await axios.get(
      `https://api.football-data.org/v4/matches/${id}`,
      { headers: { "X-Auth-Token": API_KEY } }
    );
    return response.data.match ?? response.data;
  } catch (error: any) {
    console.error("Error fetching match detail:", error.response?.data?.message || error.message);
    throw new Error(error.response?.data?.message || "Failed to fetch match detail");
  }
};

/**
 * Ambil Klasemen Liga (REAL API)
 * Default Competition: Premier League (PL) atau bisa dinamis
 */
export const getStandings = async (competitionCode: string = "PL"): Promise<StandingTable[]> => {
  try {
    const response = await axios.get(
      `https://api.football-data.org/v4/competitions/${competitionCode}/standings`,
      { headers: { "X-Auth-Token": API_KEY } }
    );
    // Standings biasanya ada array, index 0 adalah TOTAL table
    return response.data.standings?.[0]?.table || [];
  } catch (error: any) {
    console.error("Error fetching standings:", error.response?.data?.message || error.message);
    throw new Error(error.response?.data?.message || "Failed to fetch standings");
  }
};
