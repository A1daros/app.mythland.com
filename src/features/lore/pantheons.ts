export const pantheonNames: Record<string, string> = {
  greek: 'Грецький',
  norse: 'Скандинавський',
  egyptian: 'Єгипетський',
}

export const pantheonRegions: Record<string, string> = {
  greek: 'Греція',
  norse: 'Скандинавія',
  egyptian: 'Єгипет',
}

export const getPantheonName = (slug: string) => pantheonNames[slug] ?? slug

export const getPantheonRegion = (slug: string) => pantheonRegions[slug] ?? slug

// "Ще з грецького пантеону"
const pantheonGenitives: Record<string, string> = {
  greek: 'грецького',
  norse: 'скандинавського',
  egyptian: 'єгипетського',
}

export const getPantheonGenitive = (slug: string): string | undefined => pantheonGenitives[slug]
