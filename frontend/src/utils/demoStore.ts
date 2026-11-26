export type DemoReportKind = 'lost' | 'found';

export interface DemoReport {
  id: string;
  kind: DemoReportKind;
  name: string;
  category: string;
  colour: string;
  location: string;
  description: string;
  reportDate: string;
  createdAt: string;
  photoUrls?: string[];
}

const reportsKey = 'findit.demo.reports';
const reportsChangedEvent = 'findit:demo-reports-changed';

function isDemoReport(value: unknown): value is DemoReport {
  if (!value || typeof value !== 'object') return false;
  const report = value as Record<string, unknown>;
  return typeof report.id === 'string'
    && (report.kind === 'lost' || report.kind === 'found')
    && typeof report.name === 'string'
    && typeof report.category === 'string'
    && typeof report.colour === 'string'
    && typeof report.location === 'string'
    && typeof report.description === 'string'
    && typeof report.reportDate === 'string'
    && typeof report.createdAt === 'string'
    && (report.photoUrls === undefined || (Array.isArray(report.photoUrls) && report.photoUrls.every((url) => typeof url === 'string')));
}

export function getDemoReports(): DemoReport[] {
  const saved = localStorage.getItem(reportsKey);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed) || !parsed.every(isDemoReport)) {
    throw new Error('Saved demo reports are invalid. Clear this site’s local storage and try again.');
  }
  return parsed;
}

export function saveDemoReport(report: Omit<DemoReport, 'id' | 'createdAt'>): void {
  const reports = getDemoReports();
  reports.unshift({
    ...report,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(reportsKey, JSON.stringify(reports));
  window.dispatchEvent(new Event(reportsChangedEvent));
}

export function onDemoReportsChanged(callback: () => void): () => void {
  window.addEventListener(reportsChangedEvent, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(reportsChangedEvent, callback);
    window.removeEventListener('storage', callback);
  };
}
