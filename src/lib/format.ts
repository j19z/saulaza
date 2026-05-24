export function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("es-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function stageLabel(stage: string) {
  const labels: Record<string, string> = {
    group: "Grupos",
    round32: "32avos",
    round16: "Octavos",
    quarter: "Cuartos",
    semi: "Semifinal",
    bronze: "3er lugar",
    final: "Final",
  };
  return labels[stage] ?? stage;
}
