/** Ignora acentos, maiúsculas e pontuação: "sao joao" encontra "São João". */
const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Cidades que combinam com a busca; as que começam pelo texto digitado vêm primeiro. */
export function filterCities(cities: string[], query: string): string[] {
  const q = normalize(query);
  if (!q) return cities;
  const starts: string[] = [];
  const contains: string[] = [];
  for (const city of cities) {
    const name = normalize(city);
    if (name.startsWith(q)) starts.push(city);
    else if (name.includes(q)) contains.push(city);
  }
  return [...starts, ...contains];
}

/** Cidade com exatamente o nome digitado. */
export function findCity(cities: string[], query: string): string | undefined {
  const q = normalize(query);
  return q ? cities.find(city => normalize(city) === q) : undefined;
}
