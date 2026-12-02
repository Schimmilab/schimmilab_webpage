// Manually maintained (NOT touched by scripts/sync-anytype.py).
// Experiments listed here show a health notice on their detail page and in the
// pre-rendered HTML. scripts/generate-meta-pages.ts fails the build if an id
// here no longer exists in experiments.ts (e.g. after a slug change in Anytype).

export const HEALTH_NOTICE =
  "Hinweis: Dieser Beitrag dokumentiert ein persönliches Experiment und meine eigenen Beobachtungen. " +
  "Er ist keine medizinische Beratung und ersetzt keine ärztliche Diagnose oder Behandlung. " +
  "Elektro- und Feldgeräte haben Gegenanzeigen, etwa bei Herzschrittmachern oder anderen Implantaten und in der Schwangerschaft. " +
  "Wer gesundheitliche Beschwerden hat oder Medikamente nimmt, sollte vor der Anwendung ärztlichen Rat einholen.";

export const HEALTH_NOTICE_IDS: readonly string[] = [
  "galvanischer-feinstrom-heimtherapie-mit-dem-moser",
  "wellness-sonne-hybride-hf-feldplatte",
];

export function hasHealthNotice(id: string): boolean {
  return HEALTH_NOTICE_IDS.includes(id);
}
