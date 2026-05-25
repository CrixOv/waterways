import { BoundingBox } from '@/domain/types';

/**
 * Formátuje bounding box pro Overpass QL: (minLat,minLon,maxLat,maxLon)
 */
function bbox(bb: BoundingBox): string {
  return `(${bb.minLat},${bb.minLon},${bb.maxLat},${bb.maxLon})`;
}

/**
 * Dotaz pro načtení sledovaných vodních cest v oblasti.
 * Zahrnuje řeky a kanály (waterway=river/canal) — sledované splavné cesty v ČR
 * (Vltava, Labe, Ohře, Baťův kanál…). Vynechává potoky a stoky (stream, drain).
 */
export function buildWaterwaysQuery(bb: BoundingBox): string {
  const b = bbox(bb);
  return `
[out:json][timeout:60];
(
  way["waterway"="river"]${b};
  way["waterway"="canal"]${b};
  way["route"="ferry"]${b};
);
out body geom;
`.trim();
}

/**
 * Dotaz pro načtení mostů nad vodními cestami.
 * Hledá pouze objekty s navigačními clearance daty nebo seamark tagem –
 * tyto tagy se prakticky nevyskytují na mostech bez vztahu k vodní cestě.
 */
export function buildBridgesQuery(bb: BoundingBox): string {
  const b = bbox(bb);
  return `
[out:json][timeout:60];
(
  node["seamark:type"="bridge"]${b};
  node["bridge"="yes"]["seamark:air_draught"]${b};
  node["bridge"="yes"]["maxheight:physical"]${b};
  node["bridge"="yes"]["clearance:height"]${b};
  node["man_made"="bridge"]["seamark:air_draught"]${b};
  node["man_made"="bridge"]["maxheight:physical"]${b};
  way["man_made"="bridge"]["seamark:air_draught"]${b};
  way["man_made"="bridge"]["maxheight:physical"]${b};
);
out body geom;
`.trim();
}

/**
 * Dotaz pro načtení plavebních komor.
 * Tagy waterway=lock_gate a waterway=lock jsou výlučně na vodních cestách.
 */
export function buildLocksQuery(bb: BoundingBox): string {
  const b = bbox(bb);
  return `
[out:json][timeout:60];
(
  node["waterway"="lock_gate"]${b};
  node["waterway"="lock"]${b};
  way["waterway"="lock"]${b};
  node["seamark:type"="lock_basin"]${b};
);
out body geom;
`.trim();
}

/**
 * Dotaz pro načtení hloubkových sondáží v oblasti.
 */
export function buildDepthSoundingsQuery(bb: BoundingBox): string {
  const b = bbox(bb);
  return `
[out:json][timeout:60];
(
  node["seamark:type"="sounding"]${b};
  node["depth"]${b};
  node["seamark:sounding:depth"]${b};
);
out body;
`.trim();
}

/**
 * Kombinovaný dotaz pro všechna data najednou (efektivnější pro menší oblasti).
 */
export function buildCombinedQuery(bb: BoundingBox): string {
  const b = bbox(bb);
  return `
[out:json][timeout:60];
(
  way["waterway"~"^(river|canal|stream|drain)$"]${b};
  way["bridge"="yes"]${b};
  node["bridge"="yes"]${b};
  node["waterway"="lock_gate"]${b};
  node["waterway"="lock"]${b};
  way["waterway"="lock"]${b};
  node["seamark:type"="sounding"]${b};
  node["depth"]${b};
);
out body geom;
`.trim();
}
