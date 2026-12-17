/** Load the same static content in an HTTP-served browser or Node server. */
export async function loadContent(manifestUrl = new URL("./data/manifest.json", import.meta.url), readJson = fetchJson) {
  const manifest = await readJson(manifestUrl);
  if (manifest.schemaVersion !== 1 && manifest.schemaVersion !== 2) {
    throw new Error(`Unsupported content schema ${manifest.schemaVersion}`);
  }
  const data = await Promise.all(Object.entries(manifest.files).map(async ([key, file]) => [
    key, await readJson(new URL(file, manifestUrl))
  ]));
  const content = Object.fromEntries(data);
  const pokemonById = new Map(content.pokemon.map(row => [row.id, row]));
  const itemsById = new Map(content.items.map(row => [row.id, row]));
  const typesById = new Map(content.types.map(row => [row.id, row]));
  const regionsById = new Map(content.regions.map(row => [row.id, row]));
  const legendaryEventsByPokemonId = new Map((content.legendaryEvents ?? []).map(row => [row.pokemonId, row]));
  const evolutionsByFrom = Map.groupBy
    ? Map.groupBy(content.evolutions, row => row.from)
    : content.evolutions.reduce((groups, row) => {
        if (!groups.has(row.from)) groups.set(row.from, []);
        groups.get(row.from).push(row);
        return groups;
      }, new Map());
  const megas = content.megas ?? [];
  const megasById = new Map(megas.map(row => [row.id, row]));
  const megasByStoneId = new Map(megas.map(row => [row.stoneId, row]));
  const megasByBaseId = new Map();
  const megasByChainId = new Map();
  for (const row of megas) {
    if (!megasByBaseId.has(row.baseId)) megasByBaseId.set(row.baseId, []);
    megasByBaseId.get(row.baseId).push(row);
    if (!megasByChainId.has(row.evolutionChainId)) megasByChainId.set(row.evolutionChainId, []);
    megasByChainId.get(row.evolutionChainId).push(row);
  }
  const phase4 = content.phase4 ?? { factions: [], gymLeaders: [], eliteFour: [], champions: [], gmaxBosses: [], paradoxIds: [], ultraBeastIds: [] };
  const factionsById = new Map(phase4.factions.map(row => [row.id, row]));
  const gymLeadersById = new Map(phase4.gymLeaders.map(row => [row.id, row]));
  const gymLeadersByType = new Map(phase4.gymLeaders.map(row => [row.type, row]));
  const eliteFourById = new Map(phase4.eliteFour.map(row => [row.id, row]));
  const championsByGen = new Map(phase4.champions.map(row => [row.gen, row]));
  const gmaxById = new Map(phase4.gmaxBosses.map(row => [row.id, row]));
  return {
    manifest,
    ...content,
    megas,
    phase4,
    pokemonById,
    itemsById,
    typesById,
    regionsById,
    legendaryEventsByPokemonId,
    evolutionsByFrom,
    megasById,
    megasByStoneId,
    megasByBaseId,
    megasByChainId,
    factionsById,
    gymLeadersById,
    gymLeadersByType,
    eliteFourById,
    championsByGen,
    gmaxById,
  };
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} loading ${url}`);
  return response.json();
}
