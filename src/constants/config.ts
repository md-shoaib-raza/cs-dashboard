const SHEET_ID = import.meta.env.VITE_SHEET_ID
export const REVENUE_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;
export const ADOPTION_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=1881859681`;

export const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
export const BU_COLORS = { DS: '#6366f1', NC: '#10b981' };