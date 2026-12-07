// The explore_alternatives prompt: a prompt-level adaptation of Recoding-Decoding
// (Luo, King, Puett, and Smith 2026), which steers a language model away from its
// modal answers to open-ended "search quest" requests (research topics, designs,
// cases, survey questions) so that it keeps producing diverse, creative ideas.
//
// The full algorithm runs a completion loop: before each sentence it prepends a random
// priming phrase ("**Related to NOUN:**") to the prompt and appends a random diverting
// token (the first three letters of a common word), then lets the model complete the
// sentence. The server makes no model calls, so this prompt does the sampling here and
// hands the assistant one priming noun and one diverting stem per idea. Each request
// draws a fresh set, so asking again yields a different region of the search space.
// The authors' own implementation, which runs the loop, is the /quest skill for Claude
// Code (https://gking.harvard.edu/quest/).
//
// Both word lists below were written for this server. They follow the paper's recipe
// (common English nouns, and three-letter stems of common English words) but are not the
// /quest vocabulary files, which carry a noncommercial license.

/** The paper the prompt adapts, in APA style. */
export const RD_CITATION =
  'Luo, Q., King, G., Puett, M., & Smith, M. D. (2026). *Inducing sustained creativity and diversity in large language models* [Working paper]. Harvard University. https://gking.harvard.edu/quest/';

/** Common English nouns for the priming phrase. */
export const PRIMING_NOUNS: readonly string[] = [
  'ACCIDENT', 'ADVICE', 'AIRPORT', 'ALARM', 'ANCESTOR', 'ANIMAL', 'ANSWER', 'APPLE', 'ARCHIVE', 'ARMY',
  'AUCTION', 'BABY', 'BAKERY', 'BALANCE', 'BANK', 'BARN', 'BATTERY', 'BEACH', 'BELL', 'BICYCLE',
  'BIRTHDAY', 'BLANKET', 'BOOK', 'BORDER', 'BRIDGE', 'BUDGET', 'CALENDAR', 'CAMERA', 'CANAL', 'CANDLE',
  'CAPITAL', 'CARGO', 'CASTLE', 'CENSUS', 'CHAIR', 'CHILDHOOD', 'CHURCH', 'CIRCUS', 'CLIMATE', 'CLOCK',
  'CLOTHING', 'COAST', 'COFFEE', 'COIN', 'COMMITTEE', 'CONTRACT', 'COOKING', 'COTTON', 'COURT', 'CROWD',
  'DANCE', 'DEBT', 'DESERT', 'DIARY', 'DINNER', 'DOCTOR', 'DOOR', 'DREAM', 'DROUGHT', 'ELECTION',
  'ELEVATOR', 'EMPIRE', 'ENGINE', 'EXAM', 'FACTORY', 'FAMILY', 'FARM', 'FASHION', 'FENCE', 'FESTIVAL',
  'FIRE', 'FISH', 'FLAG', 'FLOOD', 'FLOWER', 'FOOD', 'FOREST', 'FRIEND', 'FUNERAL', 'FURNITURE',
  'GAME', 'GARDEN', 'GIFT', 'GLASS', 'GOLD', 'GOSSIP', 'GRAIN', 'GUEST', 'HARBOR', 'HARVEST',
  'HAT', 'HEALTH', 'HIGHWAY', 'HOLIDAY', 'HONEY', 'HORSE', 'HOSPITAL', 'HOTEL', 'HUNGER', 'ICE',
  'INSURANCE', 'ISLAND', 'JOKE', 'JOURNEY', 'KEY', 'KITCHEN', 'LADDER', 'LAKE', 'LANGUAGE', 'LANTERN',
  'LETTER', 'LIBRARY', 'LIGHT', 'LOAN', 'MACHINE', 'MAP', 'MARKET', 'MARRIAGE', 'MASK', 'MEDICINE',
  'MEMORY', 'METAL', 'MIGRATION', 'MIRROR', 'MONEY', 'MOUNTAIN', 'MOVIE', 'MUSEUM', 'MUSIC', 'NEIGHBOR',
  'NEWSPAPER', 'NOISE', 'OCEAN', 'OFFICE', 'OIL', 'ORCHARD', 'PAINT', 'PAPER', 'PARADE', 'PARK',
  'PASSPORT', 'PATENT', 'PENSION', 'PHONE', 'PILGRIM', 'PLANT', 'POETRY', 'POLICE', 'PORT', 'POST',
  'PRAYER', 'PRICE', 'PRISON', 'PROMISE', 'RADIO', 'RAILWAY', 'RAIN', 'RECIPE', 'RELIGION', 'RENT',
  'RIVER', 'ROAD', 'ROOF', 'RUMOR', 'SALT', 'SCHOOL', 'SEASON', 'SEED', 'SHADOW', 'SHIP',
  'SHOE', 'SILK', 'SKY', 'SLEEP', 'SMOKE', 'SOIL', 'SONG', 'SPORT', 'STADIUM', 'STAMP',
  'STATUE', 'STORM', 'STREET', 'SUGAR', 'TAX', 'TEA', 'TELESCOPE', 'TEMPLE', 'THEATER', 'TICKET',
  'TOOL', 'TOURISM', 'TOY', 'TRADE', 'TRAIN', 'TREATY', 'TREE', 'UNIFORM', 'VACCINE', 'VALLEY',
  'VILLAGE', 'VOICE', 'VOTE', 'WAGE', 'WALL', 'WAR', 'WATER', 'WEATHER', 'WEDDING', 'WHEEL',
  'WINDOW', 'WINE', 'WINTER', 'WOOD', 'WOOL',
];

/** Three-letter stems of common English words for the diverting token. */
export const DIVERTING_STEMS: readonly string[] = [
  'Abs', 'Acc', 'Adv', 'Aff', 'Agr', 'Alt', 'Amb', 'Ana', 'Anc', 'Ann', 'App', 'Arc', 'Arr', 'Art', 'Ass', 'Att', 'Aut',
  'Bal', 'Ban', 'Bar', 'Bas', 'Bel', 'Ben', 'Bio', 'Bla', 'Blo', 'Bor', 'Bou', 'Bra', 'Bri', 'Bro', 'Bud', 'Bur',
  'Cal', 'Cam', 'Can', 'Cap', 'Car', 'Cas', 'Cel', 'Cen', 'Cha', 'Che', 'Chi', 'Cir', 'Cla', 'Cli', 'Col', 'Com',
  'Con', 'Coo', 'Cor', 'Cou', 'Cra', 'Cre', 'Cro', 'Cul', 'Cur', 'Cyc', 'Dam', 'Dan', 'Dec', 'Def', 'Del', 'Dem',
  'Den', 'Dep', 'Des', 'Dev', 'Dia', 'Dif', 'Dis', 'Div', 'Doc', 'Dom', 'Dra', 'Dri', 'Dur', 'Eco', 'Edu', 'Ele',
  'Emp', 'Enc', 'Ene', 'Eng', 'Env', 'Equ', 'Esc', 'Eth', 'Eva', 'Exc', 'Exp', 'Ext', 'Fab', 'Fam', 'Far', 'Fea',
  'Fer', 'Fes', 'Fin', 'Fla', 'Flo', 'Fol', 'For', 'Fra', 'Fre', 'Fro', 'Fun', 'Gal', 'Gar', 'Gen', 'Geo', 'Gla',
  'Glo', 'Gov', 'Gra', 'Gre', 'Gro', 'Gua', 'Hab', 'Har', 'Hea', 'Her', 'Hid', 'His', 'Hol', 'Hor', 'Hos', 'Hum',
  'Ide', 'Ima', 'Imm', 'Imp', 'Inc', 'Ind', 'Inf', 'Inh', 'Ins', 'Int', 'Inv', 'Iso', 'Jou', 'Jud', 'Jus', 'Kin',
  'Lab', 'Lan', 'Lat', 'Lea', 'Leg', 'Lib', 'Lig', 'Lin', 'Lit', 'Loc', 'Lon', 'Mag', 'Mai', 'Man', 'Mar', 'Mas',
  'Mat', 'Mea', 'Med', 'Mem', 'Mer', 'Met', 'Mid', 'Mig', 'Mil', 'Min', 'Mis', 'Mob', 'Mod', 'Mon', 'Mor', 'Mot',
  'Mou', 'Mul', 'Mus', 'Mut', 'Nar', 'Nat', 'Nav', 'Nei', 'Net', 'Nor', 'Nov', 'Nur', 'Obs', 'Occ', 'Off', 'Opp',
  'Orc', 'Ord', 'Org', 'Ori', 'Out', 'Pal', 'Par', 'Pas', 'Pat', 'Pen', 'Per', 'Pha', 'Phi', 'Pho', 'Pil', 'Pla',
  'Pol', 'Pop', 'Por', 'Pos', 'Pot', 'Pow', 'Pra', 'Pre', 'Pri', 'Pro', 'Pub', 'Pur', 'Qua', 'Que', 'Rad', 'Ran',
  'Rea', 'Rec', 'Ref', 'Reg', 'Rel', 'Rem', 'Ren', 'Rep', 'Res', 'Ret', 'Rev', 'Rit', 'Riv', 'Rou', 'Rur', 'Sac',
  'Sal', 'San', 'Sca', 'Sch', 'Sea', 'Sec', 'Sel', 'Sen', 'Ser', 'Sha', 'She', 'Shi', 'Sig', 'Sil', 'Sim', 'Sky',
  'Sla', 'Soc', 'Sol', 'Sou', 'Spa', 'Spe', 'Spi', 'Spo', 'Sta', 'Ste', 'Sto', 'Str', 'Sub', 'Sug', 'Sum', 'Sup',
  'Sur', 'Sus', 'Sym', 'Syn', 'Tal', 'Tax', 'Tea', 'Tec', 'Tel', 'Tem', 'Ten', 'Ter', 'Tex', 'The', 'Tib', 'Tim',
  'Tol', 'Tou', 'Tra', 'Tre', 'Tri', 'Tro', 'Tru', 'Uni', 'Urb', 'Val', 'Var', 'Veg', 'Ven', 'Ver', 'Vil', 'Vis',
  'Vol', 'Vot', 'Wag', 'War', 'Wat', 'Wea', 'Wel', 'Wil', 'Win', 'Wit', 'Wor', 'Yie', 'You', 'Zon',
];

export const MIN_IDEAS = 3;
export const MAX_IDEAS = 20;
export const DEFAULT_IDEAS = 10;

export interface Cue {
  noun: string;
  stem: string;
}

/** The requested number of ideas, clamped to the allowed range, or the default when absent or not a number. */
export function ideaCount(count: string | undefined): number {
  const n = Number.parseInt(count ?? '', 10);
  if (!Number.isFinite(n)) return DEFAULT_IDEAS;
  return Math.min(MAX_IDEAS, Math.max(MIN_IDEAS, n));
}

/** `n` cues, each with a distinct noun and a distinct stem, drawn uniformly at random. */
export function drawCues(n: number, rand: () => number = Math.random): Cue[] {
  const nouns = sample(PRIMING_NOUNS, n, rand);
  const stems = sample(DIVERTING_STEMS, n, rand);
  return nouns.map((noun, i) => ({ noun, stem: stems[i] }));
}

function sample(pool: readonly string[], n: number, rand: () => number): string[] {
  const copy = [...pool];
  const k = Math.min(n, copy.length);
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(rand() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, k);
}

/** The text of the explore_alternatives prompt for one draw of cues. */
export function exploreAlternativesText(topic: string, lookingFor: string | undefined, cues: Cue[]): string {
  const what = lookingFor?.trim() || 'research ideas';
  const list = cues.map((c, i) => `${i + 1}. **Related to ${c.noun}:** ${c.stem}`).join('\n');
  return (
    `I am on a search quest: before I commit to anything, I want to map the space of possibilities, including the unconventional ones, rather than get the most common answer.\n\n` +
    `Topic: ${topic}\nLooking for: ${what}\n\n` +
    `Give me ${cues.length} ${what}, one for each cue below. The cues come from Recoding-Decoding (Luo, King, Puett, and Smith 2026), which keeps a language model producing diverse and creative ideas by pulling it away from its modal answer. Each cue pairs a priming phrase with a diverting stem:\n\n${list}\n\n` +
    'For each idea, let the priming phrase steer you toward a part of the topic you would not otherwise visit, and begin the idea with a word that starts with the diverting stem (for example, "Pas" can become "Pastoral" or "Passport"). Every idea must stay relevant to the topic and feasible, but do not drop or swap a cue because it seems odd, and do not drift back toward the conventional answer: the cues exist to move you away from it. No two ideas may share a core concept. Once the list is written, correct spelling and grammar only, without making any idea more conventional.\n\n' +
    'Then, for each idea that implies an empirical study, call choose_method with the idea to name a design that could answer it, its key identifying assumption, and an R or Python package. Fetch a section when you need to check an assumption.' +
    'Close with a short note on which ideas are the most and the least conventional, a reference list from the cite tool for the sections you used, and this reference for the method:\n\n' +
    `${RD_CITATION}\n\n` +
    'I can ask again for a fresh set of cues. If I want the full algorithm, which applies the cues sentence by sentence in a completion loop, point me to the /quest skill for Claude Code at https://gking.harvard.edu/quest/.'
  );
}
