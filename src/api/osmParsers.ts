import {
  Waterway,
  WaterwayClass,
  Bridge,
  Lock,
  DepthSounding,
  GeoLineString,
  Coordinate,
} from '@/domain/types';
import { OsmNode, OsmWay, OverpassResponse } from '@/domain/schemas';
import {
  parseOsmNumber,
  parseOsmPhone,
  parseOpeningHours,
  parseBridgeType,
} from '@/domain/utils';

// ---------------------------------------------------------------------------
// Waterways
// ---------------------------------------------------------------------------

function osmTagToWaterwayClass(tag: string): WaterwayClass {
  switch (tag) {
    case 'river': return 'river';
    case 'canal': return 'canal';
    case 'stream': return 'stream';
    case 'drain': return 'drain';
    default: return 'other';
  }
}

function wayToGeoLineString(way: OsmWay): GeoLineString {
  return {
    type: 'LineString',
    coordinates: way.geometry.map((pt) => [pt.lon, pt.lat]),
  };
}

export function parseWaterways(response: OverpassResponse): Waterway[] {
  return response.elements
    .filter((el): el is OsmWay => el.type === 'way' && !!el.tags?.['waterway'])
    .filter((way) => way.geometry.length >= 2)
    .map((way): Waterway => {
      const tags = way.tags ?? {};
      const waterwayTag = tags['waterway'] ?? '';
      return {
        id: `osm-way-${way.id}`,
        name: tags['name'] ?? null,
        class: osmTagToWaterwayClass(waterwayTag),
        geometry: wayToGeoLineString(way),
        depthM: parseOsmNumber(tags['maxdepth'] ?? tags['depth']),
        widthM: parseOsmNumber(tags['width']),
        maxSpeedKmh: parseOsmNumber(tags['maxspeed:water'] ?? tags['maxspeed']),
        navigable:
          waterwayTag === 'river' ||
          waterwayTag === 'canal' ||
          tags['boat'] === 'yes' ||
          tags['motorboat'] === 'yes' ||
          tags['ship'] === 'yes' ||
          tags['navigation'] === 'yes',
        tags,
      };
    });
}

// ---------------------------------------------------------------------------
// Bridges
// ---------------------------------------------------------------------------

function nodeToCoordinate(node: OsmNode): Coordinate {
  return { latitude: node.lat, longitude: node.lon };
}

function wayCenter(way: OsmWay): Coordinate {
  if (way.geometry.length === 0) return { latitude: 0, longitude: 0 };
  const mid = Math.floor(way.geometry.length / 2);
  return { latitude: way.geometry[mid].lat, longitude: way.geometry[mid].lon };
}

export function parseBridges(response: OverpassResponse): Bridge[] {
  const bridges: Bridge[] = [];

  for (const el of response.elements) {
    const tags = el.tags ?? {};

    // Přeskočíme elementy bez bridge / man_made=bridge tagu
    const isBridge =
      tags['bridge'] === 'yes' ||
      tags['man_made'] === 'bridge' ||
      tags['seamark:type'] === 'bridge';
    if (!isBridge) continue;

    let coordinate: Coordinate;
    if (el.type === 'node') {
      coordinate = nodeToCoordinate(el);
    } else if (el.type === 'way') {
      coordinate = wayCenter(el);
    } else {
      continue;
    }

    // Průjezdná výška – zkusíme více OSM tagů
    const clearanceHeightM =
      parseOsmNumber(tags['seamark:air_draught']) ??
      parseOsmNumber(tags['maxheight:physical']) ??
      parseOsmNumber(tags['clearance:height']) ??
      parseOsmNumber(tags['maxheight']);

    const clearanceWidthM =
      parseOsmNumber(tags['clearance:width']) ??
      parseOsmNumber(tags['maxwidth']) ??
      parseOsmNumber(tags['width']);

    // Přeskočíme mosty bez jakýchkoli navigačních dat
    if (clearanceHeightM === null && clearanceWidthM === null) continue;

    bridges.push({
      id: `osm-${el.type}-${el.id}`,
      name: tags['name'] ?? null,
      coordinate,
      clearanceHeightM,
      clearanceWidthM,
      type: parseBridgeType(tags),
      maxWeightT: parseOsmNumber(tags['maxweight']),
      closed: tags['access'] === 'no' || tags['closed'] === 'yes',
      note: tags['note'] ?? tags['description'] ?? null,
      tags,
    });
  }

  return bridges;
}

// ---------------------------------------------------------------------------
// Locks (Plavební komory)
// ---------------------------------------------------------------------------

export function parseLocks(response: OverpassResponse): Lock[] {
  const locks: Lock[] = [];

  for (const el of response.elements) {
    const tags = el.tags ?? {};

    const isLock =
      tags['waterway'] === 'lock_gate' ||
      tags['waterway'] === 'lock' ||
      tags['lock'] === 'yes' ||
      tags['seamark:type'] === 'lock_basin';
    if (!isLock) continue;

    let coordinate: Coordinate;
    if (el.type === 'node') {
      coordinate = nodeToCoordinate(el);
    } else if (el.type === 'way') {
      coordinate = wayCenter(el);
    } else {
      continue;
    }

    const clearanceHeightM =
      parseOsmNumber(tags['maxheight:physical']) ??
      parseOsmNumber(tags['seamark:air_draught']) ??
      parseOsmNumber(tags['clearance:height']);

    const chamberWidthM =
      parseOsmNumber(tags['lock:width']) ??
      parseOsmNumber(tags['chamber:width']) ??
      parseOsmNumber(tags['width']);

    const chamberLengthM =
      parseOsmNumber(tags['lock:length']) ??
      parseOsmNumber(tags['chamber:length']) ??
      parseOsmNumber(tags['length']);

    locks.push({
      id: `osm-${el.type}-${el.id}`,
      name: tags['name'] ?? tags['ref'] ?? null,
      coordinate,
      clearanceHeightM,
      chamberWidthM,
      chamberLengthM,
      operatingHours: parseOpeningHours(tags['opening_hours']),
      phone:
        parseOsmPhone(tags['phone']) ??
        parseOsmPhone(tags['contact:phone']),
      fee: tags['fee'] ?? null,
      liftM: parseOsmNumber(tags['lock:lift']) ?? parseOsmNumber(tags['lift']),
      closed:
        tags['access'] === 'no' ||
        tags['disused'] === 'yes' ||
        tags['abandoned'] === 'yes',
      note: tags['note'] ?? tags['description'] ?? null,
      operator: tags['operator'] ?? null,
      tags,
    });
  }

  return locks;
}

// ---------------------------------------------------------------------------
// Depth soundings
// ---------------------------------------------------------------------------

export function parseDepthSoundings(response: OverpassResponse): DepthSounding[] {
  return response.elements
    .filter((el): el is OsmNode => el.type === 'node')
    .filter((node) => {
      const tags = node.tags ?? {};
      return (
        tags['seamark:type'] === 'sounding' ||
        !!tags['depth'] ||
        !!tags['seamark:sounding:depth']
      );
    })
    .map((node): DepthSounding | null => {
      const tags = node.tags ?? {};
      const depthM =
        parseOsmNumber(tags['seamark:sounding:depth']) ??
        parseOsmNumber(tags['depth']);
      if (depthM === null) return null;

      return {
        id: `osm-node-${node.id}`,
        coordinate: { latitude: node.lat, longitude: node.lon },
        depthM,
        measuredAt: tags['seamark:sounding:date'] ?? null,
        source: tags['source'] ?? 'OpenStreetMap',
      };
    })
    .filter((s): s is DepthSounding => s !== null);
}
