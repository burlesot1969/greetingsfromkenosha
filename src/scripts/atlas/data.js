/**
 * Greetings From Kenosha - Postcard Editions & Waypoints Data Store
 * Single Source of Truth: Loaded dynamically from window.__GFK_STOPS__
 * (injected at build time by Astro from src/content/stops/*.json)
 */

export const ENTRY_TYPES = {
  FIELD_JOURNAL: 'field-journal',
  WAYPOINT: 'waypoint'
};

export const WAYPOINT_PLACEHOLDER_IMAGE = '/assets/waypoint-placeholder.svg';

export function normalizeEntryType(itemOrType) {
  const raw = typeof itemOrType === 'string' ? itemOrType : itemOrType?.type;
  if (typeof raw === 'string' && raw.trim().toLowerCase() === ENTRY_TYPES.WAYPOINT) {
    return ENTRY_TYPES.WAYPOINT;
  }
  return ENTRY_TYPES.FIELD_JOURNAL;
}

export function isWaypointEntry(item) {
  return normalizeEntryType(item) === ENTRY_TYPES.WAYPOINT;
}

export function getEntryDisplayBadge(item) {
  if (isWaypointEntry(item)) {
    return 'WAYPOINT';
  }
  return item?.edition || item?.plannedEdition || 'No. 00';
}

export function getEntryImageUrl(item) {
  const raw = (item?.imageUrl || '').trim();
  if (raw) {
    return raw.startsWith('./') ? raw.replace(/^\.\//, '/') : raw;
  }
  if (isWaypointEntry(item)) return WAYPOINT_PLACEHOLDER_IMAGE;
  return '';
}

function normalizeMarkerRecord(item, isPlanned = false) {
  if (!item || typeof item !== 'object') return item;
  const type = normalizeEntryType(item);
  const trackingCode = typeof item.trackingCode === 'string' ? item.trackingCode.trim() : '';
  const cleanImg = (item.imageUrl || '').trim().replace(/^\.\//, '/');

  if (type === ENTRY_TYPES.WAYPOINT) {
    return {
      ...item,
      type: ENTRY_TYPES.WAYPOINT,
      edition: '',
      editionNum: null,
      ...(isPlanned ? { plannedEdition: '' } : {}),
      ...(trackingCode ? { trackingCode } : { trackingCode: '' }),
      imageUrl: cleanImg,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lng)
    };
  }

  return {
    ...item,
    type: ENTRY_TYPES.FIELD_JOURNAL,
    ...(trackingCode ? { trackingCode } : {}),
    imageUrl: cleanImg,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lng)
  };
}

export const DEFAULT_MARKERS =
  typeof window !== 'undefined' && Array.isArray(window.__GFK_STOPS__)
    ? window.__GFK_STOPS__
    : [];

class MarkerStore {
  constructor() {
    this.markers = DEFAULT_MARKERS.map(m => normalizeMarkerRecord(m, false));
    this.plannedMarkers = this.loadLocalPlanned().map(m => normalizeMarkerRecord(m, true));
    this.listeners = [];
    try {
      localStorage.removeItem('wpa_custom_live_coordinates');
    } catch (e) {}
  }

  updateMarkerCoordinates(id, lat, lng) {
    const idx = this.markers.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.markers[idx] = {
        ...this.markers[idx],
        lat: parseFloat(lat),
        lng: parseFloat(lng)
      };
      this.notify();
      return this.markers[idx];
    }
    return null;
  }

  setPlannedMarkers(list) {
    const deletedIds = this.loadDeletedPlannedIds();
    const localStored = this.loadLocalPlanned().map(m => normalizeMarkerRecord(m, true));
    const localMap = new Map(localStored.map(item => [item.id, item]));

    const publishedEditions = new Set(
      this.markers
        .filter(m => !isWaypointEntry(m))
        .map(m => (m.edition || '').toLowerCase().replace(/\s+/g, ''))
        .filter(Boolean)
    );
    const publishedIds = new Set(this.markers.map(m => m.id));

    const combined = [];
    const seenIds = new Set();

    const isItemAlreadyPublished = (item) => {
      if (publishedIds.has(item.id)) return true;
      if (isWaypointEntry(item)) return false;
      const itemEditionClean = (item.plannedEdition || item.edition || '').toLowerCase().replace(/\s+/g, '');
      return Boolean(itemEditionClean && publishedEditions.has(itemEditionClean));
    };

    if (Array.isArray(list)) {
      for (const rawItem of list) {
        const item = normalizeMarkerRecord(rawItem, true);
        if (!deletedIds.has(item.id) && !isItemAlreadyPublished(item)) {
          const localItem = localMap.get(item.id) || {};
          const merged = normalizeMarkerRecord({
            ...localItem,
            ...item,
            imageUrl: item.imageUrl || localItem.imageUrl || '',
            lat: parseFloat(localItem.lat ?? item.lat),
            lng: parseFloat(localItem.lng ?? item.lng)
          }, true);
          combined.push(merged);
          seenIds.add(merged.id);
        }
      }
    }

    for (const item of localStored) {
      if (!seenIds.has(item.id) && !deletedIds.has(item.id) && !isItemAlreadyPublished(item)) {
        combined.push(item);
        seenIds.add(item.id);
      }
    }

    this.plannedMarkers = combined;
    this.saveLocalPlanned();
    this.notify();
  }

  exportPlannedMarkersJSON() {
    return JSON.stringify(this.plannedMarkers, null, 2);
  }

  exportPlannedMarkersFileContent() {
    return `/**\n * PRIVATE LOCAL-ONLY CURATOR PLANNING LAYER\n * This file is git-ignored and NEVER pushed to GitHub.\n * Total Draft Pins: ${this.plannedMarkers.length}\n * Generated: ${new Date().toLocaleString()}\n */\n\nexport const PLANNED_MARKERS = ${JSON.stringify(this.plannedMarkers, null, 2)};\n`;
  }

  importPlannedMarkers(data) {
    let list = data;
    if (typeof data === 'string') {
      try {
        let clean = data.trim();
        if (clean.includes('=')) {
          clean = clean.split('=').slice(1).join('=').trim().replace(/;$/, '');
        }
        list = JSON.parse(clean);
      } catch (e) {
        return { success: false, error: 'Invalid JSON/Code format.' };
      }
    }

    if (!Array.isArray(list)) {
      return { success: false, error: 'Data must be an array of markers.' };
    }

    const current = this.loadLocalPlanned().map(m => normalizeMarkerRecord(m, true));
    const map = new Map(current.map(m => [m.id, m]));
    let importedCount = 0;

    list.forEach(m => {
      if (m && (m.id || m.title)) {
        const id = m.id || `plan-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
        map.set(id, normalizeMarkerRecord({
          ...m,
          id,
          lat: parseFloat(m.lat),
          lng: parseFloat(m.lng)
        }, true));
        importedCount++;
      }
    });

    this.plannedMarkers = Array.from(map.values());
    this.saveLocalPlanned();
    this.notify();
    return { success: true, count: importedCount, total: this.plannedMarkers.length };
  }

  addPlannedMarker(plannedData) {
    const type = normalizeEntryType(plannedData);
    const id = plannedData.id || `${type === ENTRY_TYPES.WAYPOINT ? 'plan-wp' : 'plan'}-${Date.now()}`;
    const newPlanned = normalizeMarkerRecord({
      ...plannedData,
      id,
      type,
      plannedEdition: type === ENTRY_TYPES.WAYPOINT ? '' : (plannedData.plannedEdition || 'Draft'),
      trackingCode: (plannedData.trackingCode || '').trim(),
      status: plannedData.status || 'Researching',
      lat: parseFloat(plannedData.lat),
      lng: parseFloat(plannedData.lng),
      dateAdded: new Date().toISOString()
    }, true);

    this.plannedMarkers.push(newPlanned);
    this.saveLocalPlanned();
    this.notify();
    return newPlanned;
  }

  updatePlannedMarker(id, updatedData) {
    const idx = this.plannedMarkers.findIndex(m => m.id === id);
    if (idx !== -1) {
      const existing = this.plannedMarkers[idx];
      const type = normalizeEntryType(updatedData.type ?? existing.type);
      this.plannedMarkers[idx] = normalizeMarkerRecord({
        ...existing,
        ...updatedData,
        type,
        plannedEdition: type === ENTRY_TYPES.WAYPOINT ? '' : (updatedData.plannedEdition ?? existing.plannedEdition ?? 'Draft'),
        trackingCode: updatedData.trackingCode !== undefined ? String(updatedData.trackingCode).trim() : (existing.trackingCode || ''),
        lat: parseFloat(updatedData.lat ?? existing.lat),
        lng: parseFloat(updatedData.lng ?? existing.lng)
      }, true);
      this.saveLocalPlanned();
      this.notify();
      return this.plannedMarkers[idx];
    }
    return null;
  }

  deletePlannedMarker(id) {
    const deletedIds = this.loadDeletedPlannedIds();
    deletedIds.add(id);
    this.saveDeletedPlannedIds(deletedIds);

    this.plannedMarkers = this.plannedMarkers.filter(m => m.id !== id);
    this.saveLocalPlanned();
    this.notify();
    return true;
  }

  saveLocalPlanned() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('wpa_local_planned_markers', JSON.stringify(this.plannedMarkers));
      }
    } catch (e) {
      console.warn('Could not save planned markers to localStorage', e);
    }
  }

  loadLocalPlanned() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('wpa_local_planned_markers');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.warn('Could not load planned markers from localStorage', e);
    }
    return [];
  }

  loadDeletedPlannedIds() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('wpa_deleted_planned_ids');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            return new Set(parsed);
          }
        }
      }
    } catch (e) {}
    return new Set();
  }

  saveDeletedPlannedIds(setObj) {
    try {
      localStorage.setItem('wpa_deleted_planned_ids', JSON.stringify([...setObj]));
    } catch (e) {}
  }

  _filterByType(list, typeFilter = 'all') {
    if (!typeFilter || typeFilter === 'all') return list;
    const normalizedFilter = normalizeEntryType(typeFilter);
    return list.filter(m => normalizeEntryType(m) === normalizedFilter);
  }

  _sortMarkers(list) {
    return [...list].sort((a, b) => {
      const aIsWp = isWaypointEntry(a);
      const bIsWp = isWaypointEntry(b);
      if (aIsWp !== bIsWp) {
        return aIsWp ? 1 : -1;
      }
      if (!aIsWp && !bIsWp) {
        const numA = typeof a.editionNum === 'number' ? a.editionNum : 999;
        const numB = typeof b.editionNum === 'number' ? b.editionNum : 999;
        if (numA !== numB) return numA - numB;
      }
      const dateA = a.dateAdded ? Date.parse(a.dateAdded) : 0;
      const dateB = b.dateAdded ? Date.parse(b.dateAdded) : 0;
      if (dateA !== dateB) return dateA - dateB;
      return (a.title || '').localeCompare(b.title || '');
    });
  }

  getAll(includePlanned = false, typeFilter = 'all') {
    const list = includePlanned ? [...this.markers, ...this.plannedMarkers] : [...this.markers];
    return this._sortMarkers(this._filterByType(list, typeFilter));
  }

  getPublished(typeFilter = 'all') {
    return this._sortMarkers(this._filterByType(this.markers, typeFilter));
  }

  getDefault(typeFilter = 'all') {
    return this.getPublished(typeFilter);
  }

  getPlanned(typeFilter = 'all') {
    return this._filterByType([...this.plannedMarkers], typeFilter);
  }

  getCounts(includePlanned = false) {
    const list = includePlanned ? [...this.markers, ...this.plannedMarkers] : [...this.markers];
    let fieldJournals = 0;
    let waypoints = 0;
    list.forEach(m => {
      if (isWaypointEntry(m)) {
        waypoints++;
      } else {
        fieldJournals++;
      }
    });
    return {
      all: list.length,
      fieldJournals,
      waypoints
    };
  }

  getById(id) {
    return this.markers.find(m => m.id === id) || this.plannedMarkers.find(m => m.id === id) || null;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    const all = this.getAll();
    this.listeners.forEach(fn => fn(all));
  }
}

export const markerStore = new MarkerStore();
