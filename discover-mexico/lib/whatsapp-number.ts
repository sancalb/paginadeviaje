const previousMonterreyNumber = "528135294738";
const monterreyNumber = "528117803429";

export function resolveWhatsAppNumber(configured = ""): string {
  // Existing deployments may still have the previous Monterrey number configured.
  if (configured === previousMonterreyNumber || configured === `+${previousMonterreyNumber}`) {
    return configured.replace(previousMonterreyNumber, monterreyNumber);
  }
  return configured;
}
