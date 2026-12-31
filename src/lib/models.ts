export const MODEL_ALIASES = [
  'zahr-mini', 'zahr-extra', 'zahr-pro', 'zahr-water',
  'zahr-helium', 'zahr-luminar', 'zahr-pentagon'
] as const;
export type ModelAlias = typeof MODEL_ALIASES[number];

export function publicModelName(alias: string) {
  const names: Record<string, string> = {
    'zahr-mini': 'Zahr Mini', 'zahr-extra': 'Zahr Extra', 'zahr-pro': 'Zahr Pro',
    'zahr-water': 'Zahr Water', 'zahr-helium': 'Zahr Helium',
    'zahr-luminar': 'Zahr Luminar', 'zahr-pentagon': 'Zahr Pentagon'
  };
  return names[alias] ?? alias;
}
