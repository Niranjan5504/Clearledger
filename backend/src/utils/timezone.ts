const IST_TIMEZONE = 'Asia/Kolkata';

const pad2 = (n: number): string => String(n).padStart(2, '0');

export const getISTDateParts = (date: Date = new Date()) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = map.hour === '24' ? '00' : map.hour;
  const minute = map.minute;

  return {
    year,
    month,
    day,
    dateStr: `${map.year}-${map.month}-${map.day}`,
    monthKey: `${map.year}-${map.month}`,
    timeStr: `${hour}:${minute}`,
  };
};

export const getTodayIST = (): string => getISTDateParts().dateStr;

export const getCurrentMonthIST = (): string => getISTDateParts().monthKey;

export const getCurrentTimeIST = (): string => getISTDateParts().timeStr;

/**
 * Converts a YYYY-MM-DD date and HH:mm time in Asia/Kolkata (+05:30) to a UTC Date object.
 */
export const istDateTimeToUTC = (dateStr: string, timeStr = '12:00'): Date => {
  const normalizedTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '12:00';
  const isoString = `${dateStr}T${normalizedTime}:00+05:30`;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }
  return parsed;
};

export const getDaysInMonth = (monthKey: string): number => {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return 30;
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
};

export const getMonthDateRange = (monthKey: string): { startDate: string; endDate: string } => {
  const days = getDaysInMonth(monthKey);
  return {
    startDate: `${monthKey}-01`,
    endDate: `${monthKey}-${pad2(days)}`,
  };
};

export const getDaysRemainingInMonthIST = (monthKey: string): number => {
  const today = getISTDateParts();
  const totalDays = getDaysInMonth(monthKey);

  if (monthKey === today.monthKey) {
    return Math.max(1, totalDays - today.day + 1);
  }
  if (monthKey > today.monthKey) {
    return totalDays;
  }
  return 0;
};

export const getDaysElapsedInMonthIST = (monthKey: string): number => {
  const today = getISTDateParts();
  const totalDays = getDaysInMonth(monthKey);

  if (monthKey === today.monthKey) {
    return Math.max(1, today.day);
  }
  if (monthKey < today.monthKey) {
    return totalDays;
  }
  return 1;
};

export const getRecentMonthsIST = (count: number, endMonthKey?: string): string[] => {
  const base = endMonthKey || getCurrentMonthIST();
  const [yStr, mStr] = base.split('-');
  let year = Number(yStr);
  let month = Number(mStr);
  const months: string[] = [];

  for (let i = 0; i < count; i += 1) {
    months.unshift(`${year}-${pad2(month)}`);
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return months;
};

export const formatMonthLabel = (monthKey: string): string => {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, 1));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};
