const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function formatDate(dateString: string): string {
  const d = new Date(dateString);
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTime(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatOdds(value: number | null): string {
  if (value === null || value === undefined) return '-';
  return value > 0 ? `+${value}` : `${value}`;
}

export function oddsColorClass(value: number | null): string {
  if (value === null || value === undefined) return '';
  return value > 0 ? 'odds-positive' : 'odds-negative';
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'final': return 'Final';
    case 'in': return 'En vivo';
    case 'scheduled': return 'Programado';
    case 'postponed': return 'Pospuesto';
    case 'cancelled': return 'Cancelado';
    default: return status;
  }
}

export function statusColorClass(status: string): string {
  switch (status) {
    case 'final': return 'bg-blue-50 text-blue-600';
    case 'in': return 'bg-red-50 text-live';
    case 'scheduled': return 'bg-gray-100 text-gray-500';
    case 'postponed': return 'bg-amber-50 text-amber-600';
    case 'cancelled': return 'bg-red-50 text-red-600';
    default: return 'bg-gray-100 text-gray-500';
  }
}
