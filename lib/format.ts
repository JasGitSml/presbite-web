export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  return `Rp${rounded.toLocaleString('id-ID')}`;
}

export function getFirstName(fullName?: string | null): string {
  if (!fullName || !fullName.trim()) return 'Student';
  return fullName.trim().split(/\s+/)[0];
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getNextMilestone(completedOrders: number): number {
  return Math.floor(completedOrders / 10) * 10 + 10;
}

export function getMilestoneProgress(completedOrders: number): {
  currentInCycle: number;
  remaining: number;
  nextMilestone: number;
  percent: number;
} {
  const nextMilestone = getNextMilestone(completedOrders);
  const currentInCycle = completedOrders % 10;
  const remaining = 10 - currentInCycle;
  const percent = (currentInCycle / 10) * 100;
  return {
    currentInCycle,
    remaining,
    nextMilestone,
    percent,
  };
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 2) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortTime(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
