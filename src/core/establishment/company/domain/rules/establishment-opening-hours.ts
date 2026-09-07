/**
 * The "is this establishment open right now" rule, as pure functions over
 * plain opening-hour windows.
 *
 * It lives here rather than only on the Establishment aggregate because the
 * storefront search/detail queries need to answer the same question from a
 * projection, without paying to hydrate a whole aggregate. Expressing it
 * twice is exactly how the two would drift apart, so both callers share this
 * (see establishment-status.ts for the same pattern applied to
 * enabled/suspended/deactivated).
 */

// NOTE (RF020): nenhum lugar do projeto define um timezone explícito hoje;
// assumimos America/Sao_Paulo por ser o único locale suportado (br) e por
// os nomes de weekday já estarem em português.
export const ESTABLISHMENT_TIMEZONE = 'America/Sao_Paulo';

export type OpeningHourWindow = {
  weekdayId: string;
  startTime: string;
  endTime: string;
};

// Mesma ordem/UUIDs de WeekdaysMapper em domain/vos/weekday.vo.ts, indexado
// pelo índice de weekday em inglês (Sunday=0..Saturday=6).
const WEEKDAY_ID_BY_ENGLISH_WEEKDAY_INDEX: readonly string[] = [
  'f8c6d8c9-6d35-46d7-9c5e-0e3e56d3b2a1', // Sunday    -> Domingo
  '1f2f5b61-2cf7-4473-aab5-2db96d0f8a87', // Monday    -> Segunda-feira
  'd7c95973-22dd-4b68-8c85-4c0c72d48a4d', // Tuesday   -> Terça-feira
  '6a4a28bc-cdd2-4f8b-a95d-8f56d5c1e4d2', // Wednesday -> Quarta-feira
  '9d3b8df5-14a7-4a8b-a8f8-6a5ef5d32d9f', // Thursday  -> Quinta-feira
  '4cb2d7d4-95d9-470d-a35d-4d2e6df8b5d1', // Friday    -> Sexta-feira
  'b95e4e88-8f5d-46db-a6b7-2fd9ef9f4c5f', // Saturday  -> Sábado
];

const ENGLISH_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

type ReferenceContext = {
  weekdayIndex: number;
  time: string;
};

function getReferenceContext(referenceDate: Date): ReferenceContext {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ESTABLISHMENT_TIMEZONE,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(referenceDate);

  const weekdayName = parts.find((part) => part.type === 'weekday')!.value;
  const hour = parts.find((part) => part.type === 'hour')!.value;
  const minute = parts.find((part) => part.type === 'minute')!.value;
  const second = parts.find((part) => part.type === 'second')!.value;

  return {
    weekdayIndex: ENGLISH_WEEKDAYS.indexOf(weekdayName),
    time: `${hour}:${minute}:${second}`,
  };
}

// NOTE: não trata janelas que cruzam meia-noite (ex.: 22:00-02:00) — se
// startTime > endTime a janela nunca casa. Fora do escopo da RF020.
export function computeIsOpenNow(
  openingHours: OpeningHourWindow[],
  referenceDate: Date = new Date(),
): boolean {
  const { weekdayIndex, time } = getReferenceContext(referenceDate);
  const todayWeekdayId = WEEKDAY_ID_BY_ENGLISH_WEEKDAY_INDEX[weekdayIndex];

  return openingHours.some(
    (window) =>
      window.weekdayId === todayWeekdayId &&
      window.startTime <= time &&
      time <= window.endTime,
  );
}

export type OpeningHoursBoundary = {
  isOpenNow: boolean;
  nextBoundaryType: 'opens' | 'closes' | null;
  nextBoundaryTime: string | null;
  nextBoundaryWeekdayId: string | null;
};

function truncateToMinutes(time: string): string {
  return time.slice(0, 5);
}

// Mesma limitação de computeIsOpenNow: não trata janelas que cruzam meia-noite.
export function computeNextOpeningBoundary(
  openingHours: OpeningHourWindow[],
  referenceDate: Date = new Date(),
): OpeningHoursBoundary {
  const { weekdayIndex: todayIndex, time: nowTime } =
    getReferenceContext(referenceDate);

  const isOpenNow = computeIsOpenNow(openingHours, referenceDate);

  if (isOpenNow) {
    const todayWeekdayId = WEEKDAY_ID_BY_ENGLISH_WEEKDAY_INDEX[todayIndex];

    const matchingWindows = openingHours.filter(
      (window) =>
        window.weekdayId === todayWeekdayId &&
        window.startTime <= nowTime &&
        nowTime <= window.endTime,
    );

    const closesAt = matchingWindows.reduce(
      (latest, window) => (window.endTime > latest ? window.endTime : latest),
      matchingWindows[0].endTime,
    );

    return {
      isOpenNow: true,
      nextBoundaryType: 'closes',
      nextBoundaryTime: truncateToMinutes(closesAt),
      nextBoundaryWeekdayId: null,
    };
  }

  for (let dayOffset = 0; dayOffset <= 6; dayOffset++) {
    const weekdayIndex = (todayIndex + dayOffset) % 7;
    const weekdayId = WEEKDAY_ID_BY_ENGLISH_WEEKDAY_INDEX[weekdayIndex];

    const candidates = openingHours.filter(
      (window) =>
        window.weekdayId === weekdayId &&
        (dayOffset > 0 || window.startTime > nowTime),
    );

    if (candidates.length === 0) continue;

    const opensAt = candidates.reduce(
      (earliest, window) =>
        window.startTime < earliest ? window.startTime : earliest,
      candidates[0].startTime,
    );

    return {
      isOpenNow: false,
      nextBoundaryType: 'opens',
      nextBoundaryTime: truncateToMinutes(opensAt),
      nextBoundaryWeekdayId: weekdayId,
    };
  }

  return {
    isOpenNow: false,
    nextBoundaryType: null,
    nextBoundaryTime: null,
    nextBoundaryWeekdayId: null,
  };
}
