// 所有奖励以分保存；签到日统一为北京时间（Asia/Shanghai）。
export const SIGN_REWARDS = [18, 58, 66, 18, 42, 18, 111, 18, 18, 18, 18, 18, 18, 551];
export const cash = (cents) => (Number(cents || 0) / 100).toFixed(2);
export const walletTotal = (u = {}) => Number(u.wallet || 0) + Number(u.signCash || 0);
const signDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
});
export function localDate(date = new Date()) {
  const parts = Object.fromEntries(signDateFormat.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export function signProgress(u = {}, date = new Date()) {
  const today = localDate(date);
  // 北京时间不实行夏令时，以业务日期的UTC表示计算上一自然日。
  const yesterday = new Date(`${today}T00:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const previousDate = yesterday.toISOString().slice(0, 10);
  const done = u.signedDate === today;
  const savedDays = Math.min(14, Math.max(0, Number(u.signDays || 0)));
  const continuous = u.signedDate === previousDate && savedDays < 14;
  const completed = done ? savedDays : continuous ? savedDays : 0;
  const day = done ? Math.max(1, savedDays) : completed + 1;
  return { today, done, completed, day, reward: SIGN_REWARDS[day - 1] };
}
