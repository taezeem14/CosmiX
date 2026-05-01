/**
 * Constellation data and loader
 */

// IAU 88 constellation data with stick figures
// Lines are pairs of star HIP IDs that form the stick figure
export const CONSTELLATION_DATA = [
  { name: 'Orion', abbr: 'Ori', lines: [[26311,25930],[25930,25336],[27989,26311],[27989,25336],[24436,25336],[24436,26311],[27989,22449],[22449,22845],[22845,23453],[24436,24608],[27989,28614]], mythology: 'The great hunter of Greek mythology, placed among the stars by Zeus.' },
  { name: 'Ursa Major', abbr: 'UMa', lines: [[54061,53910],[53910,58001],[58001,59774],[59774,62956],[62956,65378],[65378,67301],[59774,54061]], mythology: 'The Great Bear, associated with the nymph Callisto in Greek mythology.' },
  { name: 'Leo', abbr: 'Leo', lines: [[49669,50583],[50583,54872],[54872,57632],[49669,48455],[48455,47908],[47908,46750],[46750,45238]], mythology: 'The Nemean Lion slain by Hercules in his first labor.' },
  { name: 'Scorpius', abbr: 'Sco', lines: [[80763,78820],[78820,78265],[80763,82396],[82396,84143],[84143,86228],[86228,87073],[87073,86670],[86670,85927],[85927,85696]], mythology: 'The scorpion that killed Orion, placed opposite him in the sky.' },
  { name: 'Cassiopeia', abbr: 'Cas', lines: [[3179,4427],[4427,6686],[6686,8886],[8886,11407]], mythology: 'The vain queen of Ethiopia, punished by Poseidon.' },
  { name: 'Cygnus', abbr: 'Cyg', lines: [[102098,100453],[100453,97649],[100453,95947],[100453,102488],[102098,104732]], mythology: 'The swan, associated with Zeus and the story of Leda.' },
  { name: 'Lyra', abbr: 'Lyr', lines: [[91262,91971],[91971,92420],[92420,93194],[93194,92791],[92791,91971]], mythology: 'The lyre of Orpheus, placed in the sky by Zeus.' },
  { name: 'Aquila', abbr: 'Aql', lines: [[97649,97278],[97278,95501],[97649,99473],[99473,98036]], mythology: 'The eagle that carried Zeus\'s thunderbolts.' },
  { name: 'Gemini', abbr: 'Gem', lines: [[36850,37826],[36850,34693],[34693,30883],[30883,29655],[37826,35550],[35550,32362],[32362,31681]], mythology: 'The twins Castor and Pollux, sons of Zeus.' },
  { name: 'Taurus', abbr: 'Tau', lines: [[11767,15863],[11767,20455],[20455,20894],[20894,21421],[21421,20205]], mythology: 'The bull form taken by Zeus to abduct Europa.' },
  { name: 'Canis Major', abbr: 'CMa', lines: [[32349,33579],[33579,34444],[32349,31592],[31592,30324],[32349,33160]], mythology: 'Orion\'s faithful hunting dog.' },
  { name: 'Virgo', abbr: 'Vir', lines: [[62956,60129],[60129,57757],[57757,58948],[58948,61941],[61941,63090],[63090,62956]], mythology: 'Associated with Demeter, goddess of harvest.' },
  { name: 'Sagittarius', abbr: 'Sgr', lines: [[86032,85670],[85670,84379],[84379,83081],[83081,82396],[86032,88048],[88048,89931]], mythology: 'The centaur archer, identified with Chiron.' },
  { name: 'Pegasus', abbr: 'Peg', lines: [[677,113963],[113963,112158],[112158,113368],[113368,677]], mythology: 'The winged horse born from Medusa\'s blood.' },
  { name: 'Andromeda', abbr: 'And', lines: [[677,4427],[4427,9640],[9640,14328]], mythology: 'Princess chained to a rock, saved by Perseus.' },
  { name: 'Perseus', abbr: 'Per', lines: [[9884,13268],[13268,14576],[9884,14328],[14328,18532],[9884,17448]], mythology: 'The hero who slew Medusa and saved Andromeda.' },
  { name: 'Boötes', abbr: 'Boo', lines: [[69673,67927],[67927,67459],[69673,71075],[71075,72105],[69673,67459]], mythology: 'The plowman or herdsman who guards the bears.' },
  { name: 'Corona Borealis', abbr: 'CrB', lines: [[72105,75695],[75695,76267],[76267,76952],[76952,78159]], mythology: 'The crown of Ariadne, given by Dionysus.' },
  { name: 'Draco', abbr: 'Dra', lines: [[56211,61281],[61281,68756],[68756,75458],[75458,78527],[78527,85670],[85670,87585]], mythology: 'The dragon guarding the golden apples of the Hesperides.' },
  { name: 'Ursa Minor', abbr: 'UMi', lines: [[7588,72607],[72607,75097],[75097,77055],[77055,79822],[79822,82080],[82080,85822]], mythology: 'The Little Bear, often identified as Arcas.' },
  { name: 'Pisces', abbr: 'Psc', lines: [[7097,8198],[8198,9487],[9487,4906],[4906,3786],[3786,114971]], mythology: 'The fishes representing Aphrodite and Eros.' },
  { name: 'Aries', abbr: 'Ari', lines: [[8102,9884],[9884,13209]], mythology: 'The golden ram whose fleece was sought by Jason.' },
  { name: 'Libra', abbr: 'Lib', lines: [[72622,74785],[74785,76333],[76333,76600],[76600,72622]], mythology: 'The scales of justice, associated with Astraea.' },
  { name: 'Capricornus', abbr: 'Cap', lines: [[100064,100345],[100345,104139],[104139,107556],[107556,105881],[105881,100064]], mythology: 'The sea-goat, associated with the god Pan.' },
  { name: 'Aquarius', abbr: 'Aqr', lines: [[109074,109139],[109139,110395],[110395,111497],[111497,112961]], mythology: 'The water bearer, often identified with Ganymede.' },
  { name: 'Cancer', abbr: 'Cnc', lines: [[42806,42911],[42911,44066],[44066,43103],[43103,42806]], mythology: 'The crab sent by Hera to distract Hercules.' },
  { name: 'Leo Minor', abbr: 'LMi', lines: [[49593,51233],[51233,53229]], mythology: 'A small lion constellation.' },
  { name: 'Carina', abbr: 'Car', lines: [[30438,45238],[45238,50099],[50099,52419],[52419,30438]], mythology: 'The keel of Jason\'s ship Argo.' },
  { name: 'Centaurus', abbr: 'Cen', lines: [[71683,68002],[68002,67464],[67464,61932],[61932,60718]], mythology: 'The wise centaur Chiron, teacher of heroes.' },
  { name: 'Crux', abbr: 'Cru', lines: [[61084,60718],[62434,59747]], mythology: 'The Southern Cross, a navigation symbol.' },
];

export const CONSTELLATION_INDEX = CONSTELLATION_DATA.map(c => ({
  type: 'constellation', id: c.abbr, name: c.name, abbreviation: c.abbr,
  searchText: `${c.name} ${c.abbr}`,
}));

export function getConstellationByAbbr(abbr) {
  return CONSTELLATION_DATA.find(c => c.abbr === abbr);
}

export async function loadConstellations() {
  try {
    const r = await fetch('/data/constellations.json');
    if (r.ok) return await r.json();
  } catch {}
  return CONSTELLATION_DATA;
}
