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
  const fieldClassificationById = new Map();
  const fieldAbilitiesById = new Map(Object.entries(content.fieldAbilityCatalog.abilityCatalog));
  const fieldSkillsById = new Map(Object.entries(content.fieldAbilityCatalog.fieldSkillCatalog));
  const fieldEffectsById = new Map(Object.entries(content.fieldAbilityCatalog.effectDefinitions));
  // Preserve the source catalogue for research, exclude Illusion from playable content.
  fieldAbilitiesById.delete('illusion');
  fieldEffectsById.delete('initial-disguise');
  for (const [id,a] of fieldAbilitiesById)
    if ([...a.fieldEffectIds,...a.battleEffectIds].some(e=>!fieldEffectsById.has(e)))
      throw new Error("Unknown field effect: "+id);
  for (const row of content.fieldClassification.forms) {
    if (fieldClassificationById.has(row.id) || !pokemonById.has(row.id))
      throw new Error(`Invalid field classification: ${row.id}`);
    if (!row.abilityRollPool.length || row.abilityRollPool.some(a => !Object.hasOwn(content.fieldAbilityCatalog.abilityCatalog, a.id)) ||
        row.fieldSkillId && !fieldSkillsById.has(row.fieldSkillId))
      throw new Error(`Invalid field identity: ${row.id}`);
    if (row.fieldSkillId && (!row.fieldSkill?.evidence?.length ||
        row.types[row.fieldSkill.typeSlot-1] !== row.fieldSkill.qualifyingType ||
        row.fieldSkillCandidatesByType.find(t=>t.skills.length)?.skills[0] !== row.fieldSkillId))
      throw new Error("Invalid field skill evidence: "+row.id);
    const playable = row.originalAbilities.some(a => a.id === 'illusion')
      ? {...row, originalAbilities: row.originalAbilities.filter(a => a.id !== 'illusion'),
         abilityRollPool: row.abilityRollPool.filter(a => a.id !== 'illusion'),
         roles: row.roles.filter(role => role !== 'information')}
      : row;
    fieldClassificationById.set(row.id, playable);
  }
  if (fieldClassificationById.size !== pokemonById.size ||
      content.pokemon.some(row => !fieldClassificationById.has(row.id)))
    throw new Error("Missing field classification");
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
  const megasByStoneId = new Map(megas.filter(row => row.stoneId).map(row => [row.stoneId, row]));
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
  // ── Battle 2.0 Stage 2 runtime indexes (read-only alongside legacy field-combat) ──
  const battle2MovesById = new Map();
  const battle2LearnsetsByFormId = new Map();
  const battle2AbilitiesById = new Map();
  const battle2AbilityFormsById = new Map();
  const battle2MegaAbilitiesByFormId = new Map();
  const battle2ItemsContract = content.battle2ItemsContract ?? null;
  if (content.battle2Moves) {
    for (const [id, mv] of Object.entries(content.battle2Moves.moves)) {
      battle2MovesById.set(id, mv);
    }
    if (!battle2MovesById.has('struggle')) throw new Error("Missing battle2 special move: struggle");
    const tb = battle2MovesById.get('tera-blast');
    if (tb && tb.supportStatus !== 'excluded') throw new Error("tera-blast must be excluded");
  }
  if (content.battle2Learnsets) {
    for (const [formId, entry] of Object.entries(content.battle2Learnsets.forms)) {
      if (!pokemonById.has(formId)) throw new Error(`Unknown form in battle2Learnsets: ${formId}`);
      for (const [mid] of entry.levelUp) {
        if (mid === 'tera-blast') throw new Error(`Excluded move tera-blast in levelUp of ${formId}`);
        if (battle2MovesById.size && !battle2MovesById.has(mid)) throw new Error(`Unknown move ${mid} in levelUp of ${formId}`);
      }
      for (const mid of entry.teachable) {
        if (mid === 'tera-blast') throw new Error(`Excluded move tera-blast in teachable of ${formId}`);
        if (battle2MovesById.size && !battle2MovesById.has(mid)) throw new Error(`Unknown move ${mid} in teachable of ${formId}`);
      }
      battle2LearnsetsByFormId.set(formId, entry);
    }
    if (battle2LearnsetsByFormId.size !== pokemonById.size) {
      throw new Error(`battle2Learnsets size mismatch: ${battle2LearnsetsByFormId.size} !== ${pokemonById.size}`);
    }
  }
  if (content.battle2Abilities) {
    for (const [id, ab] of Object.entries(content.battle2Abilities.abilities)) {
      battle2AbilitiesById.set(id, ab);
    }
    if (battle2AbilitiesById.get('illusion')?.battleStatus !== 'passive-noop') {
      throw new Error("battle2Abilities must preserve illusion as passive-noop");
    }
    for (const [formId, entry] of Object.entries(content.battle2Abilities.forms)) {
      if (!pokemonById.has(formId)) throw new Error(`Unknown form in battle2Abilities: ${formId}`);
      if (!entry.normalPool?.length) throw new Error(`Empty normalPool in battle2Abilities for ${formId}`);
      if (entry.hidden && entry.normalPool.some(s => s.id === entry.hidden.id || s.slot === 3)) {
        throw new Error(`Hidden ability leaked into normalPool of ${formId}`);
      }
      battle2AbilityFormsById.set(formId, entry);
    }
    if (battle2AbilityFormsById.size !== pokemonById.size) {
      throw new Error(`battle2AbilityForms size mismatch: ${battle2AbilityFormsById.size} !== ${pokemonById.size}`);
    }
  }
  if (content.battle2MegaAbilities) {
    for (const [megaId, entry] of Object.entries(content.battle2MegaAbilities.forms)) {
      if (!megasById.has(megaId)) throw new Error(`Unknown mega in battle2MegaAbilities: ${megaId}`);
      if (battle2AbilitiesById.size && !battle2AbilitiesById.has(entry.abilityId)) {
        throw new Error(`Unknown mega ability ${entry.abilityId} for ${megaId}`);
      }
      battle2MegaAbilitiesByFormId.set(megaId, entry);
    }
    if (battle2MegaAbilitiesByFormId.size !== megasById.size) {
      throw new Error(`battle2MegaAbilities size mismatch: ${battle2MegaAbilitiesByFormId.size} !== ${megasById.size}`);
    }
  }
  return {
    manifest,
    ...content,
    megas,
    phase4,
    pokemonById,
    fieldClassificationById,
    fieldAbilitiesById,
    fieldSkillsById,
    fieldEffectsById,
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
    battle2MovesById,
    battle2LearnsetsByFormId,
    battle2AbilitiesById,
    battle2AbilityFormsById,
    battle2MegaAbilitiesByFormId,
    battle2ItemsContract,
  };
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} loading ${url}`);
  return response.json();
}
