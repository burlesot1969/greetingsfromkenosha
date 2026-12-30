/**
 * Main Application Controller for Greetings From Kenosha
 * Coordinates TOC sidebar, Map interactions, Search & Surveyor Coordinate Tool
 */

import {
  markerStore,
  ENTRY_TYPES,
  WAYPOINT_PLACEHOLDER_IMAGE,
  isWaypointEntry,
  getEntryDisplayBadge,
  getEntryImageUrl
} from './data.js';
import { kenoshaMap } from './map.js';
import { eraJukebox } from './jukebox.js';

class GreetingsApp {
  constructor() {
    this.searchQuery = '';
    this.activeTypeFilter = 'all';
    this.selectedMarkerId = null;
    this.currentLightboxId = null;
    this.activeTour = null;
    this.activeTourIndex = 0;
    this.isCuratorMode = false;
    this.hasLocalPlannedData = false;
    this.currentMobileView = 'map';
    this._preloadedImages = new Set();
    this._audioCtx = null;
    this._suggestedEditionDefault = '';
    this._suggestedImageDefault = '';
    try {
      this.isPlainTextMode = localStorage.getItem('wpa_plain_text_mode') === 'true';
    } catch (e) {
      this.isPlainTextMode = false;
    }
  }

  async init() {
    // 1. Setup Animated Project Intro Splash Screen / Welcome Curtain IMMEDIATELY
    this.setupIntroCurtain();

    // 2. Initialize Leaflet Map
    try {
      kenoshaMap.init('kenosha-map');
    } catch (e) {
      console.warn('Leaflet map init error:', e);
    }

    // 3. Initialize 1930s Era Radio Jukebox Engine & UI
    try {
      eraJukebox.init();
    } catch (e) {
      console.warn('Era Jukebox init deferred:', e);
    }

    // 4. Check Curator Planning Mode & load local-only draft file if present
    try {
      await this.checkCuratorMode();
    } catch (e) {
      console.warn('Check curator mode error:', e);
    }

    // 5. Render initial markers
    this.refreshMarkers();

    // 6. If in Curator Mode, render planned draft pins
    if (this.isCuratorMode) {
      this.updateCuratorModeState();
    }

    // 7. Setup event listeners & Surveyor Tool
    this.setupEventListeners();

    // 8. Set initial mobile view (default to map view on small screens <= 768px so map is immediately visible)
    if (window.innerWidth <= 768) {
      this.setMobileView('map');
    }

    // 9. Subscribe to data changes
    markerStore.subscribe(() => {
      this.refreshMarkers();
      if (this.isCuratorMode) {
        this.updateCuratorModeState();
      }
    });

    // 10. Setup Guided Walking Tours & Check URL Deep-Link (?tour=..., #00, #01, ?edition=01)
    this.initGuidedTours();

    setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const tourParam = params.get('tour');
      if (tourParam && this.startTour(tourParam, 0)) {
        return;
      }
      this.checkUrlDeepLink();
    }, 280);

    window.addEventListener('hashchange', () => {
      this.checkUrlDeepLink();
    });

    // Automatically highlight the first marker after initial load if no deep link or active tour
    setTimeout(() => {
      if (!this.currentLightboxId && !window.location.hash && !this.activeTour) {
        const markers = markerStore.getAll();
        if (markers.length > 0) {
          this.selectedMarkerId = markers[0].id;
          if (kenoshaMap && typeof kenoshaMap.highlightMarkerPin === 'function') {
            kenoshaMap.highlightMarkerPin(markers[0].id);
          }
        }
      }
    }, 450);
  }

  setupIntroCurtain() {
    const curtain = document.getElementById('wpa-intro-curtain');
    const exploreBtn = document.getElementById('btn-intro-explore');
    const closeBtn = document.getElementById('btn-intro-close');
    const substackBtn = document.getElementById('btn-intro-substack');
    const replayBtn = document.getElementById('btn-replay-intro');
    if (!curtain) return;

    let isDismissed = false;

    const dismissCurtain = () => {
      if (isDismissed) return;
      isDismissed = true;
      curtain.classList.add('fade-out');
      curtain.style.pointerEvents = 'none';

      setTimeout(() => {
        curtain.style.display = 'none';
      }, 750);

      // Activate glowing pin beacons on the map to invite interaction
      try {
        if (kenoshaMap && typeof kenoshaMap.activatePinBeacons === 'function') {
          setTimeout(() => {
            kenoshaMap.activatePinBeacons();
          }, 350);

          setTimeout(() => {
            kenoshaMap.deactivatePinBeacons();
          }, 14000);
        }
      } catch (err) {}
    };

    window.__dismissIntroCurtain = dismissCurtain;

    const showCurtain = () => {
      isDismissed = false;
      curtain.style.display = 'flex';
      curtain.style.pointerEvents = 'auto';
      void curtain.offsetWidth; // Force reflow
      curtain.classList.remove('fade-out');
    };

    // Clicking the dark backdrop outside the card dismisses immediately
    curtain.addEventListener('click', (e) => {
      if (e.target === curtain) {
        dismissCurtain();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissCurtain();
      });
    }

    if (exploreBtn) {
      exploreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissCurtain();
      });
    }

    if (substackBtn) {
      substackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }

    // Keyboard dismiss on Escape / Enter / Space
    window.addEventListener('keydown', (e) => {
      if (!isDismissed && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        dismissCurtain();
      }
    });

    // Replay welcome folio anytime by clicking the WPA Seal logo badge in the header
    if (replayBtn) {
      replayBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showCurtain();
      });
    }
  }

  setMobileView(view) {
    this.currentMobileView = view;
    const navMapBtn = document.getElementById('btn-mobile-view-map');
    const navIndexBtn = document.getElementById('btn-mobile-view-index');
    const sidebar = document.getElementById('wpa-sidebar');
    const backdrop = document.getElementById('wpa-sidebar-backdrop');
    const sidebarToggleBtn = document.getElementById('btn-toggle-sidebar');
    const btnBottomPeek = document.getElementById('btn-bottom-sheet-peek');

    if (view === 'index') {
      if (navMapBtn) {
        navMapBtn.classList.remove('active');
        navMapBtn.setAttribute('aria-pressed', 'false');
      }
      if (navIndexBtn) {
        navIndexBtn.classList.add('active');
        navIndexBtn.setAttribute('aria-pressed', 'true');
      }
      if (sidebar) {
        sidebar.classList.add('mobile-open');
        sidebar.classList.remove('collapsed');
      }
      if (backdrop) {
        backdrop.classList.add('active');
      }
      if (sidebarToggleBtn) {
        sidebarToggleBtn.setAttribute('aria-expanded', 'true');
      }
      if (btnBottomPeek) {
        btnBottomPeek.classList.add('hidden');
        btnBottomPeek.setAttribute('aria-expanded', 'true');
      }
    } else {
      // Map view
      if (navMapBtn) {
        navMapBtn.classList.add('active');
        navMapBtn.setAttribute('aria-pressed', 'true');
      }
      if (navIndexBtn) {
        navIndexBtn.classList.remove('active');
        navIndexBtn.setAttribute('aria-pressed', 'false');
      }
      if (sidebar) {
        sidebar.classList.remove('mobile-open');
      }
      if (backdrop) {
        backdrop.classList.remove('active');
      }
      if (sidebarToggleBtn) {
        sidebarToggleBtn.setAttribute('aria-expanded', 'false');
      }
      if (btnBottomPeek) {
        btnBottomPeek.classList.remove('hidden');
        btnBottomPeek.setAttribute('aria-expanded', 'false');
      }
    }

    // Trigger Leaflet viewport recalculation
    setTimeout(() => {
      if (kenoshaMap && kenoshaMap.map) {
        kenoshaMap.map.invalidateSize();
      }
    }, 300);
  }

  setTypeFilter(filterType) {
    const allowed = ['all', ENTRY_TYPES.FIELD_JOURNAL, ENTRY_TYPES.WAYPOINT];
    this.activeTypeFilter = allowed.includes(filterType) ? filterType : 'all';

    // Sync Postcard Index filter pills and WPA Atlas Legend filter pills
    document.querySelectorAll('.wpa-type-filter-btn, .wpa-legend-filter-btn').forEach(btn => {
      const isMatch = btn.dataset.filter === this.activeTypeFilter;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    this.refreshMarkers();
    if (this.isCuratorMode) {
      this.updateCuratorModeState();
    }
  }

  refreshMarkers() {
    const markers = markerStore.getAll(false, this.activeTypeFilter);
    this.renderTOC();
    this.updateStats();
    try {
      if (kenoshaMap && typeof kenoshaMap.renderMarkers === 'function') {
        kenoshaMap.renderMarkers(markers, (id) => this.selectMarker(id, false));
      }
    } catch (e) {
      console.warn('Map marker rendering deferred:', e);
    }
  }

  renderTOC() {
    const tocListContainer = document.getElementById('toc-marker-list');
    const emptyState = document.getElementById('toc-empty-state');
    const emptyTitle = document.getElementById('toc-empty-title');
    const emptySubtitle = document.getElementById('toc-empty-subtitle');
    const emptyResetBtn = document.getElementById('btn-reset-toc-filters');
    if (!tocListContainer) return;

    let markers = markerStore.getAll(false, this.activeTypeFilter);

    // Apply search filter
    if (this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase();
      markers = markers.filter(m =>
        (m.title && m.title.toLowerCase().includes(q)) ||
        (m.edition && m.edition.toLowerCase().includes(q)) ||
        (isWaypointEntry(m) && 'waypoint'.includes(q)) ||
        (m.trackingCode && m.trackingCode.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q)) ||
        (m.summary && m.summary.toLowerCase().includes(q)) ||
        (Array.isArray(m.tags) && m.tags.some(t => String(t).toLowerCase().includes(q)))
      );
    }

    if (markers.length === 0) {
      tocListContainer.innerHTML = '';
      if (emptyState) {
        if (emptyTitle && emptySubtitle) {
          if (this.activeTypeFilter === ENTRY_TYPES.WAYPOINT && this.searchQuery.trim() === '') {
            emptyTitle.textContent = 'No Waypoints Published Yet';
            emptySubtitle.textContent = 'Companion Waypoints will appear here alongside numbered Field Journals as they are added.';
          } else {
            emptyTitle.textContent = 'No Stops Match Filter';
            emptySubtitle.textContent = 'Try a different search term or switch back to All Stops.';
          }
        }
        if (emptyResetBtn) {
          emptyResetBtn.style.display = (this.activeTypeFilter !== 'all' || this.searchQuery.trim() !== '') ? 'inline-flex' : 'none';
        }
        emptyState.style.display = 'block';
      }
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    tocListContainer.innerHTML = markers.map(item => {
      const isSelected = item.id === this.selectedMarkerId;
      const isWaypoint = isWaypointEntry(item);
      const badgeLabel = getEntryDisplayBadge(item);
      const digits = (item.edition || '').replace(/\D/g, '');
      const numOnly = digits !== '' ? digits : '00';
      const rawLink = (item.link || '').trim();
      const hasLink = Boolean(rawLink && rawLink !== '#' && !rawLink.startsWith('javascript'));
      const substackUrl = hasLink ? rawLink : 'https://whereimaginationtakesflight.substack.com/s/greetings-from-kenosha';
      const imageUrl = getEntryImageUrl(item);
      const fallbackSrc = isWaypoint ? WAYPOINT_PLACEHOLDER_IMAGE : '/assets/Todd Burleson - 00.jpeg';
      const trackingCode = (item.trackingCode || '').trim();

      return `
        <article 
          class="wpa-toc-card ${isWaypoint ? 'wpa-toc-card-waypoint' : ''} ${isSelected ? 'active' : ''}" 
          data-id="${item.id}"
          data-type="${isWaypoint ? ENTRY_TYPES.WAYPOINT : ENTRY_TYPES.FIELD_JOURNAL}"
          tabindex="0"
          aria-label="${isWaypoint ? 'Waypoint' : `Postcard ${badgeLabel}`}: ${item.title}"
        >
          <div class="wpa-toc-card-main">
            <div class="wpa-toc-card-visual">
              ${imageUrl ? `
                <div class="wpa-toc-thumb-wrap wpa-lightbox-trigger" data-id="${item.id}" title="Click to view full postcard & flip back" role="button" tabindex="0">
                  <img src="${imageUrl}" onerror="if(!this.dataset.triedFallback){this.dataset.triedFallback='1';this.src='${fallbackSrc}';}else{this.onerror=null;}" alt="${item.title}" class="wpa-toc-thumb" loading="lazy" />
                  <span class="wpa-toc-badge-overlay ${isWaypoint ? 'wpa-toc-badge-overlay-waypoint' : ''}">${isWaypoint ? '✦ WP' : (item.edition || `#${numOnly}`)}</span>
                  <div class="wpa-toc-thumb-zoom-badge" aria-hidden="true">⟲ Flip</div>
                </div>
              ` : `
                <div class="wpa-toc-card-badge">
                  <span class="wpa-toc-badge-num">${isWaypoint ? '✦' : `#${numOnly}`}</span>
                </div>
              `}
            </div>
            <div class="wpa-toc-card-info">
              <div class="wpa-toc-card-meta">
                <span class="wpa-toc-edition ${isWaypoint ? 'wpa-toc-edition-waypoint' : ''}">${isWaypoint ? '✦ Waypoint' : badgeLabel}</span>
                ${item.year ? `<span class="wpa-toc-tag">Est. ${item.year}</span>` : ''}
                ${isWaypoint && trackingCode ? `<span class="wpa-toc-tracking-tag" title="Internal reference code">${trackingCode}</span>` : ''}
              </div>
              <h4 class="wpa-toc-card-title">${item.title}</h4>
              <p class="wpa-toc-card-addr">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                <span>${item.address}</span>
              </p>
            </div>
          </div>

          <div class="wpa-toc-card-actions">
            <button type="button" class="wpa-btn-card-map btn-card-fly" data-id="${item.id}" title="Locate ${item.title} on interactive map">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><polygon points="12 2 19 21 12 17 5 21 12 2"/></svg>
              <span>View on Map</span>
            </button>
            ${(!isWaypoint || hasLink) ? `
              <a class="wpa-btn-card-story" href="${substackUrl}" target="_blank" rel="noopener noreferrer" title="Read story on Substack (Opens in new tab)">
                <span>Substack Story</span>
                <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
              </a>
            ` : `
              <button type="button" class="wpa-btn-card-story wpa-lightbox-trigger" data-id="${item.id}" title="Open postcard and read Curator Field Notes">
                <span>Postcard &amp; Notes ⟲</span>
              </button>
            `}
          </div>
        </article>
      `;
    }).join('');

    // Attach click and touch handlers to cards
    tocListContainer.querySelectorAll('.wpa-toc-card').forEach(card => {
      const id = card.dataset.id;
      
      // Stop propagation on the Substack link so clicking it doesn't trigger card selection
      const storyLink = card.querySelector('.wpa-btn-card-story');
      if (storyLink) {
        storyLink.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      // Thumbnail click opens lightbox
      const thumb = card.querySelector('.wpa-toc-thumb-wrap');
      if (thumb) {
        thumb.addEventListener('click', (e) => {
          e.stopPropagation();
          this.openPostcardLightbox(id);
        });
        thumb.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            this.openPostcardLightbox(id);
          }
        });
      }

      // Fly to map button
      const mapBtn = card.querySelector('.wpa-btn-card-map');
      if (mapBtn) {
        mapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectMarker(id, true);
        });
      }

      // Card body click
      card.addEventListener('click', () => {
        this.selectMarker(id, true);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.selectMarker(id, true);
        }
      });

      // Bi-directional hover synchronization & background image preloading
      card.addEventListener('mouseenter', () => {
        const item = markerStore.getById(id);
        const imgUrl = getEntryImageUrl(item);
        if (imgUrl) {
          this.preloadImage(imgUrl);
        }
        if (kenoshaMap) {
          kenoshaMap.highlightMarker(id, true);
        }
      });

      card.addEventListener('mouseleave', () => {
        if (kenoshaMap) {
          kenoshaMap.highlightMarker(id, false);
        }
      });
    });
  }

  selectMarker(id, zoomOnMap = true) {
    this.selectedMarkerId = id;

    // Sync active Guided Tour bar if the clicked stop belongs to the active tour
    if (this.activeTour) {
      const tourStops = this.getActiveTourStops();
      const idx = tourStops.findIndex(s => s.id === id);
      if (idx !== -1 && idx !== this.activeTourIndex) {
        this.syncTourBarUI(idx);
      }
    }
    
    // Deactivate inviting beacon glow once a landmark is selected
    if (kenoshaMap) {
      kenoshaMap.deactivatePinBeacons();
    }
    
    // Update TOC active state
    const list = document.getElementById('toc-marker-list');
    const listRect = list ? list.getBoundingClientRect() : null;
    document.querySelectorAll('.wpa-toc-card').forEach(c => {
      if (c.dataset.id === id) {
        c.classList.add('active');
        if (listRect) {
          const cardRect = c.getBoundingClientRect();
          const isFullyVisible = (cardRect.top >= listRect.top && cardRect.bottom <= listRect.bottom);
          if (!isFullyVisible) {
            c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      } else {
        c.classList.remove('active');
      }
    });

    // If on mobile/tablet and focusing on map, close drawer and switch view to map
    if (window.innerWidth <= 768 && zoomOnMap) {
      this.setMobileView('map');
    }

    // Trigger map focus
    if (zoomOnMap) {
      kenoshaMap.focusMarker(id);
    } else {
      kenoshaMap.highlightMarkerPin(id);
    }
  }

  updateStats() {
    const visible = markerStore.getAll(false, this.activeTypeFilter);
    const counts = markerStore.getCounts(false);
    const countEl = document.getElementById('stat-total-cards');
    const mobileCountEl = document.getElementById('mobile-stat-total-cards');
    const peekCountEl = document.getElementById('peek-stat-total-cards');
    if (countEl) countEl.textContent = visible.length;
    if (mobileCountEl) mobileCountEl.textContent = visible.length;
    if (peekCountEl) peekCountEl.textContent = visible.length;

    const filterAllEl = document.getElementById('filter-count-all');
    const filterJournalsEl = document.getElementById('filter-count-journals');
    const filterWaypointsEl = document.getElementById('filter-count-waypoints');
    if (filterAllEl) filterAllEl.textContent = counts.all;
    if (filterJournalsEl) filterJournalsEl.textContent = counts.fieldJournals;
    if (filterWaypointsEl) filterWaypointsEl.textContent = counts.waypoints;
  }

  setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('toc-search-input');
    const clearBtn = document.getElementById('toc-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        if (clearBtn) {
          clearBtn.style.display = this.searchQuery ? 'flex' : 'none';
        }
        this.renderTOC();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          this.searchQuery = '';
          clearBtn.style.display = 'none';
          this.renderTOC();
          searchInput.focus();
        }
      });
    }

    // Stop Type Filter Buttons (both Postcard Index & WPA Atlas Legend)
    document.querySelectorAll('.wpa-type-filter-btn, .wpa-legend-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextFilter = btn.dataset.filter || 'all';
        this.setTypeFilter(nextFilter);
      });
    });

    const resetTocFiltersBtn = document.getElementById('btn-reset-toc-filters');
    if (resetTocFiltersBtn) {
      resetTocFiltersBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        this.searchQuery = '';
        if (clearBtn) clearBtn.style.display = 'none';
        this.setTypeFilter('all');
      });
    }

    // Mobile View Switcher Buttons & Bottom Sheet Controls
    const btnMobileMap = document.getElementById('btn-mobile-view-map');
    const btnMobileIndex = document.getElementById('btn-mobile-view-index');
    const btnCloseMobileSidebar = document.getElementById('btn-close-sidebar-mobile');
    const sidebarBackdrop = document.getElementById('wpa-sidebar-backdrop');
    const btnBottomPeek = document.getElementById('btn-bottom-sheet-peek');
    const bottomSheetHandleBar = document.getElementById('wpa-bottom-sheet-handle-bar');

    if (btnMobileMap) {
      btnMobileMap.addEventListener('click', () => {
        this.setMobileView('map');
      });
    }

    if (btnMobileIndex) {
      btnMobileIndex.addEventListener('click', () => {
        this.setMobileView('index');
      });
    }

    if (btnBottomPeek) {
      btnBottomPeek.addEventListener('click', () => {
        this.setMobileView('index');
      });
    }

    if (bottomSheetHandleBar) {
      bottomSheetHandleBar.addEventListener('click', () => {
        this.setMobileView('map');
      });

      // Swipe down gesture detection on bottom sheet handle
      let touchStartY = 0;
      bottomSheetHandleBar.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      bottomSheetHandleBar.addEventListener('touchend', (e) => {
        const touchEndY = e.changedTouches[0].clientY;
        if (touchEndY - touchStartY > 35) {
          this.setMobileView('map');
        }
      }, { passive: true });
    }

    if (btnCloseMobileSidebar) {
      btnCloseMobileSidebar.addEventListener('click', () => {
        this.setMobileView('map');
      });
    }

    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener('click', () => {
        this.setMobileView('map');
      });
    }

    // Sidebar Toggle
    const sidebarToggleBtn = document.getElementById('btn-toggle-sidebar');
    const sidebar = document.getElementById('wpa-sidebar');
    if (sidebarToggleBtn && sidebar) {
      sidebarToggleBtn.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          const isOpen = sidebar.classList.contains('mobile-open');
          this.setMobileView(isOpen ? 'map' : 'index');
        } else {
          sidebar.classList.toggle('collapsed');
          const isCollapsed = sidebar.classList.contains('collapsed');
          sidebarToggleBtn.setAttribute('aria-expanded', !isCollapsed);
          setTimeout(() => {
            kenoshaMap.map.invalidateSize();
          }, 300);
        }
      });
    }

    // Window Resize Handler to handle mobile/desktop layout transitions
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        if (sidebarBackdrop) sidebarBackdrop.classList.remove('active');
        if (sidebar) sidebar.classList.remove('mobile-open');
        if (btnBottomPeek) btnBottomPeek.classList.remove('hidden');
      } else {
        // Synchronize mobile switcher buttons
        if (this.currentMobileView === 'index') {
          if (sidebar) sidebar.classList.add('mobile-open');
          if (sidebarBackdrop) sidebarBackdrop.classList.add('active');
          if (btnBottomPeek) btnBottomPeek.classList.add('hidden');
        } else {
          if (sidebar) sidebar.classList.remove('mobile-open');
          if (sidebarBackdrop) sidebarBackdrop.classList.remove('active');
          if (btnBottomPeek) btnBottomPeek.classList.remove('hidden');
        }
      }
      setTimeout(() => {
        if (kenoshaMap && kenoshaMap.map) {
          kenoshaMap.map.invalidateSize();
        }
      }, 250);
    });

    // Reset Map View Button
    const resetViewBtn = document.getElementById('btn-reset-view');
    if (resetViewBtn) {
      resetViewBtn.addEventListener('click', () => {
        kenoshaMap.resetBounds();
        this.showToast('Reset map to Historic Downtown Kenosha bounds');
      });
    }

    // Theme Selector
    const themeSelect = document.getElementById('select-wpa-theme');
    if (themeSelect) {
      themeSelect.addEventListener('change', (e) => {
        kenoshaMap.setBaseTheme(e.target.value);
        this.showToast(`Applied ${themeSelect.options[themeSelect.selectedIndex].text} style`);
      });
    }

    // Map Legend Collapsible Toggle
    const toggleLegendBtn = document.getElementById('btn-toggle-legend');
    const closeLegendBtn = document.getElementById('btn-close-legend');
    const legendContainer = document.getElementById('wpa-legend-container');
    const mapLegend = document.getElementById('wpa-map-legend');

    if (toggleLegendBtn && mapLegend) {
      toggleLegendBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = mapLegend.style.display === 'none' || mapLegend.style.display === '';
        mapLegend.style.display = isHidden ? 'block' : 'none';
        toggleLegendBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        if (legendContainer) {
          legendContainer.classList.toggle('open', isHidden);
        }
      });
    }

    if (closeLegendBtn && mapLegend) {
      closeLegendBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mapLegend.style.display = 'none';
        if (toggleLegendBtn) toggleLegendBtn.setAttribute('aria-expanded', 'false');
        if (legendContainer) legendContainer.classList.remove('open');
      });
    }

    // Surveyor Coordinates Tool Toggle
    const btnToggleSurveyor = document.getElementById('btn-toggle-surveyor');
    const btnCloseSurveyor = document.getElementById('btn-close-surveyor');

    if (btnToggleSurveyor) {
      btnToggleSurveyor.addEventListener('click', () => {
        const isActive = kenoshaMap.toggleSurveyorMode();
        if (isActive) {
          this.showToast('📍 Surveyor Mode: Click anywhere on map to inspect coordinates!', 3500);
        }
      });
    }

    if (btnCloseSurveyor) {
      btnCloseSurveyor.addEventListener('click', () => {
        kenoshaMap.toggleSurveyorMode();
      });
    }

    // Curator Mode Badge Click / Keyboard Toggle
    const curatorBadge = document.getElementById('curator-mode-badge');
    if (curatorBadge) {
      curatorBadge.addEventListener('click', () => {
        this.toggleCuratorMode();
      });
      curatorBadge.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleCuratorMode();
        }
      });
    }

    // Curator Drafts Backup & Export Modal Controls
    const openDraftsBtn = document.getElementById('btn-open-drafts-modal');
    const closeDraftsBtn = document.getElementById('btn-close-export-modal');
    const closeDraftsDoneBtn = document.getElementById('btn-close-export-done');
    const downloadPlannedBtn = document.getElementById('btn-download-planned-js');
    const copyDraftsBtn = document.getElementById('btn-copy-drafts-json');
    const importDraftsBtn = document.getElementById('btn-import-drafts');

    if (openDraftsBtn) {
      openDraftsBtn.addEventListener('click', () => this.openDraftsExportModal());
    }
    if (closeDraftsBtn) {
      closeDraftsBtn.addEventListener('click', () => this.closeDraftsExportModal());
    }
    if (closeDraftsDoneBtn) {
      closeDraftsDoneBtn.addEventListener('click', () => this.closeDraftsExportModal());
    }
    if (downloadPlannedBtn) {
      downloadPlannedBtn.addEventListener('click', () => this.downloadPlannedMarkersFile());
    }
    if (copyDraftsBtn) {
      copyDraftsBtn.addEventListener('click', () => this.copyDraftsToClipboard());
    }
    if (importDraftsBtn) {
      importDraftsBtn.addEventListener('click', () => this.importDraftsFromTextarea());
    }

    // Postcard Artwork Lightbox Controls
    const closeLightboxBtn = document.getElementById('btn-close-lightbox');
    const flipLightboxBtn = document.getElementById('btn-lightbox-flip');
    const lightboxModal = document.getElementById('modal-postcard-lightbox');
    const imgStage = document.getElementById('lightbox-image-stage');
    const lightboxImg = document.getElementById('lightbox-img');
    const zoomHint = document.getElementById('lightbox-zoom-hint');
    const plainTextToggleBtn = document.getElementById('btn-toggle-plain-text');
    const postcardBack = document.getElementById('lightbox-postcard-back');

    if (plainTextToggleBtn && postcardBack) {
      plainTextToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.isPlainTextMode = !this.isPlainTextMode;
        postcardBack.classList.toggle('plain-text-mode', this.isPlainTextMode);
        plainTextToggleBtn.classList.toggle('active', this.isPlainTextMode);
        plainTextToggleBtn.setAttribute('aria-pressed', this.isPlainTextMode ? 'true' : 'false');
        
        // If enabling plain text and currently viewing front artwork, flip to back so notes are visible
        if (this.isPlainTextMode) {
          const flipper = document.getElementById('lightbox-postcard-flipper');
          if (flipper && !flipper.classList.contains('is-flipped')) {
            this.togglePostcardFlip();
          }
        }

        try {
          localStorage.setItem('wpa_plain_text_mode', this.isPlainTextMode ? 'true' : 'false');
        } catch (err) {}
      });

      postcardBack.addEventListener('click', (e) => {
        if (e.target.closest('a') || e.target.closest('button')) {
          return;
        }
        e.stopPropagation();
        this.togglePostcardFlip();
      });
    }

    if (closeLightboxBtn) {
      closeLightboxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closePostcardLightbox();
      });
    }
    if (flipLightboxBtn) {
      flipLightboxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.togglePostcardFlip();
      });
    }
    if (lightboxModal) {
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal || e.target.classList.contains('wpa-lightbox-container')) {
          this.closePostcardLightbox();
        }
      });
    }

    // Interactive Image Stage Zoom & Pan on desktop
    if (imgStage && lightboxImg) {
      imgStage.addEventListener('click', (e) => {
        e.stopPropagation();
        const flipper = document.getElementById('lightbox-postcard-flipper');
        if (flipper && flipper.classList.contains('is-flipped')) {
          // If back is showing, clicking stage flips back to front
          this.togglePostcardFlip();
          return;
        }

        const isInspecting = imgStage.classList.toggle('inspecting');
        if (zoomHint) {
          zoomHint.innerHTML = isInspecting
            ? `<span>Click to Zoom Out</span>`
            : `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 14z"/></svg><span>Click to Zoom Artwork</span>`;
        }
        if (!isInspecting) {
          lightboxImg.style.transformOrigin = 'center center';
        }
      });

      imgStage.addEventListener('mousemove', (e) => {
        if (imgStage.classList.contains('inspecting')) {
          const rect = imgStage.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          lightboxImg.style.transformOrigin = `${x}% ${y}%`;
        }
      });
    }

    // Global keyboard listener for Power Navigation (/, Esc, Left/Right, F, M, L, Shift+P)
    document.addEventListener('keydown', (e) => this.handleGlobalKeyDown(e));

    // Modal Planned Pin Controls
    const closePlannedBtn = document.getElementById('btn-close-planned-modal');
    const cancelPlannedBtn = document.getElementById('btn-cancel-planned');
    const formPlanned = document.getElementById('form-planned-pin');

    document.querySelectorAll('.wpa-planned-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.entryType || ENTRY_TYPES.FIELD_JOURNAL;
        this.setPlannedModalType(nextType);
      });
    });

    if (closePlannedBtn) {
      closePlannedBtn.addEventListener('click', () => this.closePlannedModal());
    }
    if (cancelPlannedBtn) {
      cancelPlannedBtn.addEventListener('click', () => this.closePlannedModal());
    }

    if (formPlanned) {
      formPlanned.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('planned-input-id')?.value.trim();
        const type = document.getElementById('planned-input-type')?.value || ENTRY_TYPES.FIELD_JOURNAL;
        const isWaypoint = type === ENTRY_TYPES.WAYPOINT;
        const edition = isWaypoint ? '' : (document.getElementById('planned-input-edition')?.value.trim() || '');
        const trackingCode = isWaypoint ? (document.getElementById('planned-input-tracking')?.value.trim() || '') : '';
        const title = document.getElementById('planned-input-title')?.value.trim();
        const address = document.getElementById('planned-input-address')?.value.trim() || 'Kenosha, WI';
        const lat = parseFloat(document.getElementById('planned-input-lat')?.value);
        const lng = parseFloat(document.getElementById('planned-input-lng')?.value);
        const status = document.getElementById('planned-input-status')?.value || 'Researching';
        const imageUrl = document.getElementById('planned-input-image')?.value.trim() || '';
        const notes = document.getElementById('planned-input-notes')?.value.trim() || '';

        if (!title || isNaN(lat) || isNaN(lng)) {
          alert('Please provide a landmark title and valid coordinates.');
          return;
        }
        if (!isWaypoint && !edition) {
          alert('Please provide a Planned Edition # for a Field Journal, or switch Stop Type to Waypoint.');
          return;
        }

        const payload = {
          type,
          title,
          address,
          lat,
          lng,
          plannedEdition: isWaypoint ? '' : edition,
          trackingCode,
          status,
          imageUrl,
          notes
        };

        let savedItem = null;
        if (id) {
          savedItem = markerStore.updatePlannedMarker(id, payload);
        } else {
          savedItem = markerStore.addPlannedMarker(payload);
        }

        this.closePlannedModal();

        // Ensure curator mode is active so pin displays immediately
        if (!this.isCuratorMode) {
          this.isCuratorMode = true;
          sessionStorage.setItem('wpa_curator_mode', 'true');
        }

        this.updateCuratorModeState();

        const label = isWaypoint
          ? (trackingCode ? `Waypoint (${trackingCode})` : 'Waypoint')
          : (savedItem?.plannedEdition || edition);
        if (id) {
          this.showToast(`✏️ Updated Planned ${isWaypoint ? 'Waypoint' : 'Pin'}: ${label}: ${title}!`, 4000);
        } else {
          this.showToast(`${isWaypoint ? '✦' : '📝'} Placed Planned ${isWaypoint ? 'Waypoint' : 'Pin'}: ${label}: ${title}!`, 4000);
        }
      });
    }

    // Repick Planned Coordinates from map
    const repickBtn = document.getElementById('btn-repick-planned-coords');
    const repickBanner = document.getElementById('repick-banner');
    const closeRepickBtn = document.getElementById('btn-close-repick');

    if (repickBtn) {
      repickBtn.addEventListener('click', () => {
        const modal = document.getElementById('modal-planned-pin');
        if (modal) {
          modal.classList.add('picking-mode');
        }

        if (repickBanner) {
          repickBanner.style.display = 'flex';
        }

        kenoshaMap.isRepicking = true;
        const mapEl = document.getElementById('kenosha-map');
        if (mapEl) mapEl.classList.add('crosshair-mode');

        kenoshaMap.onRepickCoordinate = (lat, lng) => {
          kenoshaMap.isRepicking = false;
          if (mapEl) mapEl.classList.remove('crosshair-mode');
          if (repickBanner) repickBanner.style.display = 'none';

          const latInput = document.getElementById('planned-input-lat');
          const lngInput = document.getElementById('planned-input-lng');
          if (latInput) latInput.value = parseFloat(lat).toFixed(7);
          if (lngInput) lngInput.value = parseFloat(lng).toFixed(7);

          // Drop surveyor pin to visually mark new spot
          kenoshaMap.dropSurveyorPin(lat, lng, false);

          if (modal) {
            modal.classList.remove('picking-mode');
          }

          this.showToast(`📍 Set coordinates to: ${lat.toFixed(5)}, ${lng.toFixed(5)}`, 3000);
        };
      });
    }

    if (closeRepickBtn) {
      closeRepickBtn.addEventListener('click', () => {
        kenoshaMap.isRepicking = false;
        kenoshaMap.onRepickCoordinate = null;
        const mapEl = document.getElementById('kenosha-map');
        if (mapEl) mapEl.classList.remove('crosshair-mode');
        if (repickBanner) repickBanner.style.display = 'none';

        const modal = document.getElementById('modal-planned-pin');
        if (modal) {
          modal.classList.remove('picking-mode');
        }
      });
    }

    // Global delegated click listener for on-map popup buttons
    document.addEventListener('click', (e) => {
      const createBtn = e.target.closest('#btn-surveyor-create-pin') || e.target.closest('.wpa-btn-surveyor-add');
      if (createBtn) {
        e.preventDefault();
        e.stopPropagation();
        kenoshaMap.surveyorMarker?.closePopup();
        const lat = parseFloat(createBtn.dataset.lat);
        const lng = parseFloat(createBtn.dataset.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
          this.openPlannedModal(lat, lng);
        } else if (kenoshaMap.surveyorMarker) {
          const pos = kenoshaMap.surveyorMarker.getLatLng();
          this.openPlannedModal(pos.lat, pos.lng);
        }
      }

      const editBtn = e.target.closest('.wpa-btn-field-edit');
      if (editBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = editBtn.dataset.id;
        if (id) {
          this.openEditPlannedModal(id);
        }
      }

      const deleteBtn = e.target.closest('.wpa-btn-field-delete');
      if (deleteBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = deleteBtn.dataset.id;
        if (id) {
          this.deletePlannedPin(id);
        }
      }

      // Live Postcard Repositioning Button
      const repickLiveBtn = e.target.closest('.wpa-btn-repick-live-marker');
      if (repickLiveBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = repickLiveBtn.dataset.id;
        const edition = repickLiveBtn.dataset.edition || 'Marker';
        if (id) {
          this.startRepickingLiveMarker(id, edition);
        }
      }

      // Postcard Photo Lightbox Inspection Trigger
      const lightboxTrigger = e.target.closest('.wpa-lightbox-trigger') || e.target.closest('.wpa-postcard-photo-frame');
      if (lightboxTrigger) {
        e.preventDefault();
        e.stopPropagation();
        const id = lightboxTrigger.dataset.id || this.selectedMarkerId || kenoshaMap.activeMarkerId;
        if (id) {
          this.openPostcardLightbox(id);
        }
      }
    });

    // Callback when any point is pinned or right-clicked
    kenoshaMap.onSurveyorCopied = (lat, lng) => {
      this.showToast(`📍 Copied coordinates: ${lat}, ${lng}`, 3500);
    };
  }

  startRepickingLiveMarker(id, edition) {
    const item = markerStore.getById(id);
    if (!item) return;

    kenoshaMap.markerMap.get(id)?.closePopup();

    const repickBanner = document.getElementById('repick-banner');
    const bannerText = repickBanner?.querySelector('span');
    if (bannerText) {
      bannerText.innerHTML = `<strong>Repositioning ${edition}:</strong> Click on map to place ${item.title} at new spot.`;
    }
    if (repickBanner) repickBanner.style.display = 'flex';

    kenoshaMap.isRepicking = true;
    const mapEl = document.getElementById('kenosha-map');
    if (mapEl) mapEl.classList.add('crosshair-mode');

    kenoshaMap.onRepickCoordinate = (lat, lng) => {
      kenoshaMap.isRepicking = false;
      if (mapEl) mapEl.classList.remove('crosshair-mode');
      if (repickBanner) repickBanner.style.display = 'none';

      markerStore.updateMarkerCoordinates(id, lat, lng);
      kenoshaMap.renderMarkers(markerStore.getAll(false, this.activeTypeFilter), (mid) => this.selectMarker(mid, true));

      setTimeout(() => {
        kenoshaMap.focusMarker(id, 16);
      }, 350);

      const latFormatted = lat.toFixed(7);
      const lngFormatted = lng.toFixed(7);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`${latFormatted}, ${lngFormatted}`).catch(() => {});
      }

      this.showToast(`✓ Repositioned ${edition} to ${latFormatted}, ${lngFormatted}! (Coordinates copied to clipboard)`, 5000);
    };
  }

  setPlannedModalType(type) {
    const normalizedType = type === ENTRY_TYPES.WAYPOINT ? ENTRY_TYPES.WAYPOINT : ENTRY_TYPES.FIELD_JOURNAL;
    const isWaypoint = normalizedType === ENTRY_TYPES.WAYPOINT;

    const typeInput = document.getElementById('planned-input-type');
    const editionGroup = document.getElementById('planned-edition-group');
    const editionInput = document.getElementById('planned-input-edition');
    const trackingGroup = document.getElementById('planned-tracking-group');
    const imageInput = document.getElementById('planned-input-image');
    const helperEl = document.getElementById('planned-type-helper');
    const idInput = document.getElementById('planned-input-id');
    const isCreatingNew = !idInput || !idInput.value.trim();

    if (typeInput) typeInput.value = normalizedType;

    document.querySelectorAll('.wpa-planned-type-btn').forEach(btn => {
      const isMatch = btn.dataset.entryType === normalizedType;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (editionGroup) editionGroup.style.display = isWaypoint ? 'none' : '';
    if (trackingGroup) trackingGroup.style.display = isWaypoint ? '' : 'none';

    if (editionInput) {
      editionInput.required = !isWaypoint;
      if (!isWaypoint && !editionInput.value.trim() && this._suggestedEditionDefault) {
        editionInput.value = this._suggestedEditionDefault;
      }
    }

    if (imageInput) {
      if (isWaypoint) {
        imageInput.placeholder = 'Optional (uses Waypoint placeholder if blank)';
        if (isCreatingNew && imageInput.value.trim() === this._suggestedImageDefault) {
          imageInput.value = '';
        }
      } else {
        imageInput.placeholder = 'e.g. /assets/Todd Burleson - 30.jpeg';
        if (isCreatingNew && !imageInput.value.trim() && this._suggestedImageDefault) {
          imageInput.value = this._suggestedImageDefault;
        }
      }
    }

    if (helperEl) {
      helperEl.textContent = isWaypoint
        ? 'Unnumbered companion stop — never collides with 1–100 Field Journal editions.'
        : 'Numbered 1–100 full-length Field Journal edition.';
    }
  }

  openPlannedModal(lat, lng) {
    const modal = document.getElementById('modal-planned-pin');
    const modalTitle = document.getElementById('modal-planned-title');
    const saveBtn = document.getElementById('btn-save-planned');
    const idInput = document.getElementById('planned-input-id');
    const latInput = document.getElementById('planned-input-lat');
    const lngInput = document.getElementById('planned-input-lng');
    const editionInput = document.getElementById('planned-input-edition');
    const trackingInput = document.getElementById('planned-input-tracking');
    const titleInput = document.getElementById('planned-input-title');
    const addressInput = document.getElementById('planned-input-address');
    const statusSelect = document.getElementById('planned-input-status');
    const imageInput = document.getElementById('planned-input-image');
    const notesInput = document.getElementById('planned-input-notes');

    if (!modal) return;

    if (idInput) idInput.value = '';
    if (modalTitle) modalTitle.textContent = '📝 CREATE PLANNED PIN';
    if (saveBtn) saveBtn.textContent = 'Save Planned Pin';

    if (latInput) latInput.value = parseFloat(lat).toFixed(7);
    if (lngInput) lngInput.value = parseFloat(lng).toFixed(7);

    // Calculate next suggested edition number from numbered Field Journals only (never colliding with Waypoints)
    const all = markerStore.getAll(true);
    let maxEditionNum = 0;
    all.forEach(m => {
      if (isWaypointEntry(m)) return;
      const num = typeof m.editionNum === 'number' ? m.editionNum : parseInt((m.edition || m.plannedEdition || '').replace(/\D/g, ''), 10);
      if (!isNaN(num) && num > maxEditionNum) {
        maxEditionNum = num;
      }
    });
    const nextNum = maxEditionNum + 1;
    const formattedNum = String(nextNum).padStart(2, '0');
    this._suggestedEditionDefault = `No. ${formattedNum}`;
    this._suggestedImageDefault = `/assets/Todd Burleson - ${formattedNum}.jpeg`;

    if (editionInput) {
      editionInput.value = this._suggestedEditionDefault;
    }
    if (trackingInput) trackingInput.value = '';
    if (imageInput) {
      imageInput.value = this._suggestedImageDefault;
    }
    if (titleInput) titleInput.value = '';
    if (addressInput) addressInput.value = '';
    if (statusSelect) statusSelect.value = 'Researching';
    if (notesInput) notesInput.value = '';

    // Default to Waypoint if currently filtered to Waypoints, otherwise Field Journal
    const defaultType = this.activeTypeFilter === ENTRY_TYPES.WAYPOINT
      ? ENTRY_TYPES.WAYPOINT
      : ENTRY_TYPES.FIELD_JOURNAL;
    this.setPlannedModalType(defaultType);

    modal.classList.remove('picking-mode');
    modal.classList.add('open');
    modal.style.display = 'flex';
    setTimeout(() => {
      if (titleInput) titleInput.focus();
    }, 150);
  }

  openEditPlannedModal(id) {
    const item = markerStore.getById(id);
    if (!item) {
      this.showToast('Could not find planned pin to edit');
      return;
    }

    const isWaypoint = isWaypointEntry(item);
    const modal = document.getElementById('modal-planned-pin');
    const modalTitle = document.getElementById('modal-planned-title');
    const saveBtn = document.getElementById('btn-save-planned');
    const idInput = document.getElementById('planned-input-id');
    const latInput = document.getElementById('planned-input-lat');
    const lngInput = document.getElementById('planned-input-lng');
    const editionInput = document.getElementById('planned-input-edition');
    const trackingInput = document.getElementById('planned-input-tracking');
    const titleInput = document.getElementById('planned-input-title');
    const addressInput = document.getElementById('planned-input-address');
    const statusSelect = document.getElementById('planned-input-status');
    const imageInput = document.getElementById('planned-input-image');
    const notesInput = document.getElementById('planned-input-notes');

    if (!modal) return;

    this._suggestedEditionDefault = '';
    this._suggestedImageDefault = '';

    if (idInput) idInput.value = item.id;
    if (modalTitle) {
      modalTitle.textContent = isWaypoint
        ? `✏️ EDIT PLANNED WAYPOINT${item.trackingCode ? ` • ${item.trackingCode}` : ''}`
        : `✏️ EDIT PLANNED PIN • ${item.plannedEdition || item.edition || ''}`;
    }
    if (saveBtn) saveBtn.textContent = 'Update Planned Pin';

    if (editionInput) editionInput.value = isWaypoint ? '' : (item.plannedEdition || item.edition || '');
    if (trackingInput) trackingInput.value = item.trackingCode || '';
    if (statusSelect) statusSelect.value = item.status || 'Researching';
    if (titleInput) titleInput.value = item.title || '';
    if (addressInput) addressInput.value = item.address || '';
    if (imageInput) imageInput.value = item.imageUrl || '';
    if (latInput) latInput.value = parseFloat(item.lat).toFixed(7);
    if (lngInput) lngInput.value = parseFloat(item.lng).toFixed(7);
    if (notesInput) notesInput.value = item.notes || '';

    this.setPlannedModalType(isWaypoint ? ENTRY_TYPES.WAYPOINT : ENTRY_TYPES.FIELD_JOURNAL);

    modal.classList.remove('picking-mode');
    modal.classList.add('open');
    modal.style.display = 'flex';
    setTimeout(() => {
      if (titleInput) titleInput.focus();
    }, 150);
  }

  deletePlannedPin(id) {
    const item = markerStore.getById(id);
    const isWp = item && isWaypointEntry(item);
    const pinPrefix = isWp ? 'Waypoint' : (item?.plannedEdition || item?.edition || 'Pin');
    const pinName = item ? `${pinPrefix}: ${item.title}` : 'this pin';
    
    const confirmed = window.confirm(`Are you sure you want to delete planned pin "${pinName}"?\n\nThis will remove it from your curator map layer.`);
    if (!confirmed) return;

    markerStore.deletePlannedMarker(id);
    this.updateCuratorModeState();
    this.showToast(`🗑️ Deleted Planned Pin: ${pinName}`, 3500);
  }

  closePlannedModal() {
    const modal = document.getElementById('modal-planned-pin');
    const form = document.getElementById('form-planned-pin');
    const repickBanner = document.getElementById('repick-banner');
    const mapEl = document.getElementById('kenosha-map');

    kenoshaMap.isRepicking = false;
    kenoshaMap.onRepickCoordinate = null;
    if (mapEl) mapEl.classList.remove('crosshair-mode');
    if (repickBanner) repickBanner.style.display = 'none';

    if (modal) {
      modal.classList.remove('open');
      modal.classList.remove('picking-mode');
      modal.style.display = 'none';
    }
    if (form) form.reset();
    this._suggestedEditionDefault = '';
    this._suggestedImageDefault = '';
    this.setPlannedModalType(ENTRY_TYPES.FIELD_JOURNAL);
  }

  openDraftsExportModal() {
    const modal = document.getElementById('modal-curator-export');
    const countEl = document.getElementById('curator-export-count');
    const textarea = document.getElementById('curator-drafts-textarea');
    if (!modal) return;

    const planned = markerStore.getPlanned();
    if (countEl) {
      countEl.textContent = `${planned.length} draft planned pin${planned.length === 1 ? '' : 's'}`;
    }
    if (textarea) {
      textarea.value = markerStore.exportPlannedMarkersFileContent();
    }

    modal.classList.add('open');
    modal.style.display = 'flex';
  }

  closeDraftsExportModal() {
    const modal = document.getElementById('modal-curator-export');
    if (modal) {
      modal.classList.remove('open');
      modal.style.display = 'none';
    }
  }

  downloadPlannedMarkersFile() {
    const fileContent = markerStore.exportPlannedMarkersFileContent();
    const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'planned-markers.js';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    this.showToast('📥 Downloaded planned-markers.js! Replace your project file with this.', 4500);
  }

  copyDraftsToClipboard() {
    const fileContent = markerStore.exportPlannedMarkersFileContent();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fileContent)
        .then(() => {
          this.showToast('📋 Copied planned-markers.js code to clipboard!', 3500);
        })
        .catch(() => {
          this.showToast('Could not copy automatically. Select and copy from the text box.', 3500);
        });
    }
  }

  importDraftsFromTextarea() {
    const textarea = document.getElementById('curator-drafts-textarea');
    if (!textarea || !textarea.value.trim()) {
      alert('Please paste draft JSON or JS code into the text area.');
      return;
    }

    const res = markerStore.importPlannedMarkers(textarea.value.trim());
    if (res.success) {
      this.isCuratorMode = true;
      sessionStorage.setItem('wpa_curator_mode', 'true');
      this.updateCuratorModeState();
      this.closeDraftsExportModal();
      this.showToast(`✓ Successfully imported ${res.count} draft pins! Total now: ${res.total}`, 4500);
    } else {
      alert(`Import Failed: ${res.error || 'Please check data format.'}`);
    }
  }

  openPostcardLightbox(markerId) {
    const item = markerStore.getById(markerId);
    if (!item) return;

    const modal = document.getElementById('modal-postcard-lightbox');
    const img = document.getElementById('lightbox-img');
    const editionBadge = document.getElementById('lightbox-edition-badge');
    const statusBadge = document.getElementById('lightbox-status-badge');
    const titleEl = document.getElementById('lightbox-card-title');
    const addressEl = document.getElementById('lightbox-card-address');

    // Postcard Back Elements
    const flipper = document.getElementById('lightbox-postcard-flipper');
    const flipBtnText = document.getElementById('lightbox-flip-btn-text');
    const backNotesEl = document.getElementById('lightbox-back-notes');
    const backTitleEl = document.getElementById('lightbox-back-title');
    const backAddressEl = document.getElementById('lightbox-back-address');
    const backCoordsEl = document.getElementById('lightbox-back-coords');
    const backArtistEl = document.getElementById('lightbox-back-artist');
    const backEraEl = document.getElementById('lightbox-back-era');
    const backSerialEl = document.getElementById('lightbox-back-serial');
    const backPostmarkDateEl = document.getElementById('lightbox-back-postmark-date');

    if (!modal) return;

    this.currentLightboxId = markerId;

    // Reset flipper to front side on new card load
    if (flipper) {
      flipper.classList.remove('is-flipped');
      flipper.classList.remove('is-portrait');
    }
    if (flipBtnText) {
      flipBtnText.textContent = 'Postcard Back ⟲';
    }

    const isWaypoint = isWaypointEntry(item);
    const edition = getEntryDisplayBadge(item);
    const title = item.title || 'Untitled Kenosha Postcard';
    const address = item.address || 'Kenosha, WI';
    const notes = item.summary || item.notes || 'No notes or story recorded for this landmark yet.';
    const status = item.status || (isWaypoint ? 'Companion Waypoint' : (item.isDefault ? 'Published Edition' : 'In Progress'));
    const fallbackImageUrl = isWaypoint ? WAYPOINT_PLACEHOLDER_IMAGE : '/assets/Todd Burleson - 00.jpeg';
    const imageUrl = getEntryImageUrl(item) || fallbackImageUrl;

    // Populate Front Artwork
    if (img) {
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight && img.naturalHeight > img.naturalWidth) {
          if (flipper) flipper.classList.add('is-portrait');
        } else {
          if (flipper) flipper.classList.remove('is-portrait');
        }
      };
      img.onerror = () => {
        img.onerror = null;
        if (isWaypoint) {
          img.src = WAYPOINT_PLACEHOLDER_IMAGE;
        } else {
          const altPath = imageUrl.includes('assets/') ? imageUrl.replace(/^\.\//, '/') : `/assets/${imageUrl.split('/').pop()}`;
          img.onerror = () => {
            img.onerror = null;
            img.src = fallbackImageUrl;
          };
          img.src = altPath;
        }
      };
      img.src = imageUrl;
      img.alt = `${isWaypoint ? 'Waypoint' : edition}: ${title}`;
      img.style.transformOrigin = 'center center';
    }

    const imgStage = document.getElementById('lightbox-image-stage');
    const zoomHint = document.getElementById('lightbox-zoom-hint');
    if (imgStage) {
      imgStage.classList.remove('inspecting');
    }
    if (zoomHint) {
      zoomHint.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 14z"/></svg><span>Click to Zoom Artwork</span>`;
    }

    if (editionBadge) {
      editionBadge.textContent = isWaypoint ? '✦ WAYPOINT' : edition;
      editionBadge.classList.toggle('wpa-lightbox-edition-waypoint', isWaypoint);
    }
    if (statusBadge) {
      statusBadge.textContent = status;
      statusBadge.classList.toggle('wpa-lightbox-status-waypoint', isWaypoint);
    }
    if (titleEl) titleEl.textContent = title;
    if (addressEl) addressEl.textContent = address;

    const formattedCoords = (typeof item.lat === 'number' && typeof item.lng === 'number')
      ? `${item.lat.toFixed(5)}, ${item.lng.toFixed(5)}`
      : '42.5841, -87.8188';

    // Populate Back Linen Postcard Elements
    if (backNotesEl) backNotesEl.textContent = notes;
    if (backTitleEl) backTitleEl.textContent = title;
    if (backAddressEl) backAddressEl.textContent = address;
    if (backCoordsEl) backCoordsEl.textContent = `📍 ${formattedCoords}`;
    if (backArtistEl) backArtistEl.textContent = `Artist: ${item.artist || 'Todd Burleson'}`;
    if (backEraEl) backEraEl.textContent = item.year ? `Era: Est. ${item.year}` : 'Era: Historic Downtown';
    if (backSerialEl) {
      backSerialEl.textContent = isWaypoint
        ? 'SERIES 1930s • WAYPOINT EDITION'
        : `SERIES 1930s • ${edition.toUpperCase()}`;
    }
    if (backPostmarkDateEl) {
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const now = new Date();
      backPostmarkDateEl.textContent = `${months[now.getMonth()]} ${now.getDate()}`;
    }

    const backSubstackLink = document.getElementById('lightbox-back-substack');
    if (backSubstackLink) {
      if (item.link && item.link !== '#' && !item.link.startsWith('javascript')) {
        backSubstackLink.href = item.link;
        backSubstackLink.style.display = 'inline-flex';
      } else {
        backSubstackLink.style.display = 'none';
      }
    }

    const backDossierLink = document.getElementById('lightbox-back-dossier');
    if (backDossierLink) {
      if (item.slug) {
        backDossierLink.href = `/stops/${item.slug}`;
        backDossierLink.style.display = 'inline-flex';
      } else {
        backDossierLink.style.display = 'none';
      }
    }

    // Update Deep Link URL Hash without reload
    try {
      history.replaceState(null, null, '#' + item.id);
    } catch (e) {}

    // Apply Waypoint modifier & Plain Text Accessibility Mode if active
    const postcardBack = document.getElementById('lightbox-postcard-back');
    const plainTextToggleBtn = document.getElementById('btn-toggle-plain-text');
    if (postcardBack) {
      postcardBack.classList.toggle('is-waypoint', isWaypoint);
    }
    if (postcardBack && plainTextToggleBtn) {
      postcardBack.classList.toggle('plain-text-mode', Boolean(this.isPlainTextMode));
      plainTextToggleBtn.classList.toggle('active', Boolean(this.isPlainTextMode));
      plainTextToggleBtn.setAttribute('aria-pressed', this.isPlainTextMode ? 'true' : 'false');
    }

    // Preload adjacent images for zero-lag cycling
    this.preloadAdjacentPostcards(markerId);

    modal.classList.add('open');
    modal.style.display = 'flex';
  }

  closePostcardLightbox() {
    const modal = document.getElementById('modal-postcard-lightbox');
    const imgStage = document.getElementById('lightbox-image-stage');
    const img = document.getElementById('lightbox-img');
    const flipper = document.getElementById('lightbox-postcard-flipper');

    if (imgStage) {
      imgStage.classList.remove('inspecting');
    }
    if (img) {
      img.style.transformOrigin = 'center center';
    }
    if (flipper) {
      flipper.classList.remove('is-flipped');
    }
    if (modal) {
      modal.classList.remove('open');
      modal.style.display = 'none';
    }
    this.currentLightboxId = null;

    // Clean up hash if closed
    if (window.location.hash) {
      try {
        history.replaceState(null, null, window.location.pathname + window.location.search);
      } catch (e) {}
    }
  }

  togglePostcardFlip() {
    const flipper = document.getElementById('lightbox-postcard-flipper');
    const flipBtnText = document.getElementById('lightbox-flip-btn-text');
    const imgStage = document.getElementById('lightbox-image-stage');
    if (!flipper) return;

    if (imgStage) {
      imgStage.classList.remove('inspecting');
    }

    const isFlipped = flipper.classList.toggle('is-flipped');
    if (flipBtnText) {
      flipBtnText.textContent = isFlipped ? 'View Artwork ⟳' : 'Postcard Back ⟲';
    }

    // Play subtle tactile card flip sound
    this.playCardFlipSound();
  }

  playCardFlipSound() {
    try {
      if (!this._flipAudio) {
        this._flipAudio = new Audio('/assets/card-flip.mp3');
        this._flipAudio.volume = 0.5;
        this._flipAudio.preload = 'auto';
      }
      // Clone or reset to allow clean, responsive playback on fast repeated flips
      const sound = this._flipAudio.cloneNode();
      sound.volume = 0.5;
      const playPromise = sound.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          this._flipAudio.currentTime = 0;
          this._flipAudio.play().catch(() => {});
        });
      }
    } catch (e) {
      // Audio playback fails gracefully if muted or unsupported
    }
  }

  copyCurrentPostcardLink() {
    if (!this.currentLightboxId) return;
    const item = markerStore.getById(this.currentLightboxId);
    if (!item) return;

    const url = `${window.location.origin}${window.location.pathname}#${item.id}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => {
          this.showToast(`✓ Postcard link copied to clipboard!`, 3500);
        })
        .catch(() => {
          prompt('Copy direct link to this postcard:', url);
        });
    } else {
      prompt('Copy direct link to this postcard:', url);
    }
  }

  navigateLightbox(direction) {
    if (!this.currentLightboxId) return;

    let allMarkers = markerStore.getAll(this.isCuratorMode, this.activeTypeFilter);
    if (!allMarkers || allMarkers.length === 0 || !allMarkers.some(m => m.id === this.currentLightboxId)) {
      allMarkers = markerStore.getAll(this.isCuratorMode);
    }
    if (!allMarkers || allMarkers.length === 0) return;

    const currentIndex = allMarkers.findIndex(m => m.id === this.currentLightboxId);
    let nextIndex = 0;
    if (currentIndex !== -1) {
      nextIndex = (currentIndex + direction + allMarkers.length) % allMarkers.length;
    }

    const nextMarker = allMarkers[nextIndex];
    if (nextMarker) {
      this.openPostcardLightbox(nextMarker.id);
    }
  }

  checkUrlDeepLink() {
    const hash = window.location.hash.replace('#', '').trim();
    const params = new URLSearchParams(window.location.search);
    const cardParam = params.get('card') || params.get('edition') || params.get('id') || hash;
    if (!cardParam) return;

    const all = markerStore.getAll(true);
    const paramLower = cardParam.toLowerCase();
    const found = all.find(m => {
      if (m.id === cardParam) return true;
      if (m.trackingCode && m.trackingCode.toLowerCase() === paramLower) return true;
      if (!isWaypointEntry(m)) {
        const cleanParam = cardParam.replace(/\D/g, '');
        const mNum = String(m.editionNum ?? '').replace(/\D/g, '') || String(m.edition || '').replace(/\D/g, '');
        if (cleanParam && mNum && parseInt(cleanParam, 10) === parseInt(mNum, 10)) return true;
      }
      return m.title && m.title.toLowerCase().includes(paramLower);
    });

    if (found) {
      if (this.activeTypeFilter !== 'all') {
        const matchesFilter = (this.activeTypeFilter === ENTRY_TYPES.WAYPOINT) === isWaypointEntry(found);
        if (!matchesFilter) {
          this.setTypeFilter('all');
        }
      }
      // Dismiss intro prologue curtain if open
      const curtain = document.getElementById('wpa-intro-curtain');
      if (curtain && !curtain.classList.contains('fade-out')) {
        curtain.classList.add('fade-out');
        setTimeout(() => { curtain.style.display = 'none'; }, 700);
      }
      this.selectMarker(found.id, true);
      setTimeout(() => {
        this.openPostcardLightbox(found.id);
      }, 350);
    }
  }

  highlightTocCard(id, isHovered) {
    const list = document.getElementById('toc-marker-list');
    if (!list) return;
    const listRect = list.getBoundingClientRect();
    const cards = list.querySelectorAll('.wpa-toc-card');
    cards.forEach(c => {
      if (c.dataset.id === id) {
        c.classList.toggle('wpa-card-marker-highlight', isHovered);
        if (isHovered) {
          const cardRect = c.getBoundingClientRect();
          const isFullyVisible = (cardRect.top >= listRect.top && cardRect.bottom <= listRect.bottom);
          if (!isFullyVisible) {
            c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      } else {
        c.classList.remove('wpa-card-marker-highlight');
      }
    });
  }

  preloadImage(url) {
    if (!url || this._preloadedImages.has(url)) return;
    const img = new Image();
    img.src = url;
    this._preloadedImages.add(url);
  }

  preloadAdjacentPostcards(currentId) {
    const allMarkers = markerStore.getAll(this.isCuratorMode, this.activeTypeFilter);
    const idx = allMarkers.findIndex(m => m.id === currentId);
    if (idx === -1) return;
    const prevIdx = (idx - 1 + allMarkers.length) % allMarkers.length;
    const nextIdx = (idx + 1) % allMarkers.length;
    const prevUrl = getEntryImageUrl(allMarkers[prevIdx]);
    const nextUrl = getEntryImageUrl(allMarkers[nextIdx]);
    if (prevUrl) this.preloadImage(prevUrl);
    if (nextUrl) this.preloadImage(nextUrl);
  }

  handleGlobalKeyDown(e) {
    const activeTag = document.activeElement?.tagName;
    const isInputActive = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);

    // When lightbox is open
    if (this.currentLightboxId) {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.closePostcardLightbox();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.navigateLightbox(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.navigateLightbox(1);
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        this.togglePostcardFlip();
        return;
      }
      return;
    }

    if (isInputActive) {
      if (e.key === 'Escape') {
        document.activeElement.blur();
      }
      return;
    }

    // Global Shortcuts
    if (e.key === '/' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      const searchInput = document.getElementById('toc-search-input');
      const sidebar = document.getElementById('wpa-sidebar');
      if (sidebar && !sidebar.classList.contains('mobile-open') && window.innerWidth <= 768) {
        sidebar.classList.add('mobile-open');
      }
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    if (e.key === 'Escape') {
      const curtain = document.getElementById('wpa-intro-curtain');
      if (curtain && !curtain.classList.contains('fade-out')) {
        curtain.classList.add('fade-out');
        setTimeout(() => { curtain.style.display = 'none'; }, 700);
      }
      const sidebar = document.getElementById('wpa-sidebar');
      if (sidebar && sidebar.classList.contains('mobile-open')) {
        sidebar.classList.remove('mobile-open');
      }
      return;
    }

    if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      const sidebar = document.getElementById('wpa-sidebar');
      if (sidebar && window.innerWidth <= 768) {
        sidebar.classList.toggle('mobile-open');
      }
      return;
    }

    if (e.key === 'l' || e.key === 'L') {
      e.preventDefault();
      const locateBtn = document.getElementById('btn-locate-me');
      if (locateBtn) locateBtn.click();
      return;
    }

    if (e.shiftKey && (e.key === 'P' || e.key === 'p' || e.key === 'C' || e.key === 'c')) {
      e.preventDefault();
      this.toggleCuratorMode();
    }
  }

  async checkCuratorMode() {
    this.hasLocalPlannedData = false;

    // 1. Load directly from browser localStorage
    const localStored = markerStore.loadLocalPlanned();
    if (localStored && localStored.length > 0) {
      this.hasLocalPlannedData = true;
      markerStore.setPlannedMarkers(localStored);
    }

    // 2. Try loading from planned-markers.js if present
    try {
      const plannedUrl = '/planned-markers.js?t=' + Date.now();
      const module = await import(/* @vite-ignore */ plannedUrl);
      if (module && Array.isArray(module.PLANNED_MARKERS) && module.PLANNED_MARKERS.length > 0) {
        markerStore.setPlannedMarkers(module.PLANNED_MARKERS);
        this.hasLocalPlannedData = true;
      }
    } catch (e) {
      // Ignored if file not present or empty
    }

    const params = new URLSearchParams(window.location.search);
    const curatorParam = params.get('curator') || params.get('plan') || params.get('planner') || params.get('drafts');
    const isParamActive = curatorParam && (curatorParam.toLowerCase() === 'true' || curatorParam === '1');
    const storedSession = sessionStorage.getItem('wpa_curator_mode');

    // Curator mode is strictly OFF by default for public safety.
    // It is ONLY active if explicitly requested via ?curator=true or already toggled ON in this session.
    if (isParamActive) {
      this.isCuratorMode = true;
      sessionStorage.setItem('wpa_curator_mode', 'true');
    } else if (storedSession === 'true') {
      this.isCuratorMode = true;
    } else {
      this.isCuratorMode = false;
    }
  }

  toggleCuratorMode() {
    this.isCuratorMode = !this.isCuratorMode;
    sessionStorage.setItem('wpa_curator_mode', this.isCuratorMode ? 'true' : 'false');
    this.updateCuratorModeState();

    if (this.isCuratorMode) {
      const count = markerStore.getPlanned().length;
      this.showToast(`🧭 Curator Layer Visible (${count} draft pins)`, 3500);
    } else {
      this.showToast('Curator Planning Layer Hidden', 3000);
    }
  }

  updateCuratorModeState() {
    const badge = document.getElementById('curator-mode-badge');
    const countEl = document.getElementById('curator-drafts-count');
    const backupBtn = document.getElementById('btn-open-drafts-modal');
    const allPlannedList = markerStore.getPlanned();
    const filteredPlannedList = markerStore.getPlanned(this.activeTypeFilter);

    // Badge and backup button are ONLY visible when Curator Mode is actively ON
    if (badge) {
      badge.style.display = this.isCuratorMode ? 'inline-flex' : 'none';
      badge.classList.toggle('active', this.isCuratorMode);
      badge.classList.toggle('inactive', !this.isCuratorMode);
      if (countEl) {
        countEl.textContent = allPlannedList.length > 0 ? `(${allPlannedList.length})` : '';
      }
    }

    if (backupBtn) {
      backupBtn.style.display = (this.isCuratorMode && allPlannedList.length > 0) ? 'inline-flex' : 'none';
    }

    if (this.isCuratorMode) {
      kenoshaMap.renderPlannedMarkers(filteredPlannedList);
      kenoshaMap.setPlannedLayerVisibility(true);
    } else {
      kenoshaMap.setPlannedLayerVisibility(false);
    }
    kenoshaMap.renderMarkers(markerStore.getPublished(this.activeTypeFilter), (id) => this.selectMarker(id, false));
  }

  initGuidedTours() {
    const tourSelect = document.getElementById('select-wpa-tour');
    const prevBtn = document.getElementById('btn-tour-prev');
    const nextBtn = document.getElementById('btn-tour-next');
    const overviewBtn = document.getElementById('btn-tour-overview');
    const postcardBtn = document.getElementById('btn-tour-postcard');
    const exitBtn = document.getElementById('btn-tour-exit');

    if (tourSelect) {
      tourSelect.addEventListener('change', (e) => {
        const tourId = e.target.value;
        if (tourId) {
          this.startTour(tourId, 0);
        } else {
          this.exitTour();
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (!this.activeTour) return;
        const nextIdx = Math.max(0, this.activeTourIndex - 1);
        this.goToTourStep(nextIdx);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (!this.activeTour) return;
        const stops = this.getActiveTourStops();
        if (stops.length === 0) return;
        const nextIdx = (this.activeTourIndex + 1) % stops.length;
        this.goToTourStep(nextIdx);
      });
    }

    if (overviewBtn) {
      overviewBtn.addEventListener('click', () => {
        if (!this.activeTour) return;
        const stops = this.getActiveTourStops();
        kenoshaMap.fitTourBounds(stops.map(s => s.id));
      });
    }

    if (postcardBtn) {
      postcardBtn.addEventListener('click', () => {
        const stops = this.getActiveTourStops();
        const currentStop = stops[this.activeTourIndex];
        if (currentStop) {
          this.openPostcardLightbox(currentStop.id);
        }
      });
    }

    if (exitBtn) {
      exitBtn.addEventListener('click', () => this.exitTour());
    }
  }

  getAvailableTours() {
    return typeof window !== 'undefined' && Array.isArray(window.__GFK_TRAILS__)
      ? window.__GFK_TRAILS__
      : [];
  }

  getActiveTourStops() {
    if (!this.activeTour || !Array.isArray(this.activeTour.stopIds)) return [];
    return this.activeTour.stopIds
      .map(id => markerStore.getById(id))
      .filter(Boolean);
  }

  startTour(tourId, startIndex = 0) {
    const tour = this.getAvailableTours().find(t => t.id === tourId);
    if (!tour) return false;

    // Ensure all stop types (including Waypoints) are visible during the tour
    if (this.activeTypeFilter !== 'all') {
      this.setTypeFilter('all');
    }

    this.activeTour = tour;
    this.activeTourIndex = startIndex;

    const tourSelect = document.getElementById('select-wpa-tour');
    if (tourSelect) tourSelect.value = tour.id;

    const tourBar = document.getElementById('wpa-tour-bar');
    const accentEl = document.getElementById('wpa-tour-bar-accent');
    const nameEl = document.getElementById('wpa-tour-name');
    if (tourBar) tourBar.style.display = 'flex';
    if (accentEl) accentEl.style.background = tour.accentColor || '#C45934';
    if (nameEl) nameEl.textContent = tour.title;

    const tourStops = this.getActiveTourStops();
    const stopIds = tourStops.map(s => s.id);

    // Draw dashed WPA route and softly dim non-tour pins
    kenoshaMap.setTourRoute(stopIds, tour.accentColor || '#C45934');
    this.applyTourSidebarStyling(new Set(stopIds));

    // Update URL cleanly without reloading
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tour', tour.id);
      url.hash = '';
      history.replaceState(null, '', url.toString());
    } catch (e) {}

    // On mobile, ensure map is visible
    if (window.innerWidth <= 768) {
      this.setMobileView('map');
    }

    this.goToTourStep(startIndex, true);
    this.showToast(`🧭 Guided Tour: ${tour.title}`, 3200);
    return true;
  }

  syncTourBarUI(index) {
    const tourStops = this.getActiveTourStops();
    if (!this.activeTour || tourStops.length === 0) return null;

    const clamped = Math.max(0, Math.min(index, tourStops.length - 1));
    this.activeTourIndex = clamped;
    const stop = tourStops[clamped];

    const stepPill = document.getElementById('wpa-tour-step-pill');
    const titleEl = document.getElementById('wpa-tour-stop-title');
    const addrEl = document.getElementById('wpa-tour-stop-address');
    const dossierLink = document.getElementById('btn-tour-dossier');
    const prevBtn = document.getElementById('btn-tour-prev');
    const nextLabel = document.getElementById('btn-tour-next-label');

    const badge = isWaypointEntry(stop) ? '✦ Waypoint' : (stop.edition || '');
    if (stepPill) stepPill.textContent = `Stop ${clamped + 1} of ${tourStops.length}`;
    if (titleEl) titleEl.textContent = badge ? `${badge} · ${stop.title}` : stop.title;
    if (addrEl) addrEl.textContent = stop.address || 'Kenosha, WI';
    if (dossierLink) {
      if (stop.slug) {
        dossierLink.href = `/stops/${stop.slug}`;
        dossierLink.style.display = 'inline-flex';
      } else {
        dossierLink.style.display = 'none';
      }
    }
    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextLabel) {
      nextLabel.textContent = clamped === tourStops.length - 1 ? 'Start Over' : 'Next Stop';
    }
    return { stop, clamped, tourStops };
  }

  goToTourStep(index, isInitial = false) {
    const synced = this.syncTourBarUI(index);
    if (!synced) return;
    const { stop, clamped, tourStops } = synced;

    this.selectedMarkerId = stop.id;
    document.querySelectorAll('.wpa-toc-card').forEach(c => {
      c.classList.toggle('active', c.dataset.id === stop.id);
      if (c.dataset.id === stop.id) {
        c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    if (isInitial) {
      kenoshaMap.fitTourBounds(tourStops.map(s => s.id));
      setTimeout(() => {
        if (this.activeTour && this.activeTourIndex === clamped) {
          kenoshaMap.focusMarker(stop.id, 16);
        }
      }, 650);
    } else {
      kenoshaMap.focusMarker(stop.id, 16);
    }
  }

  applyTourSidebarStyling(tourIdSet) {
    document.querySelectorAll('.wpa-toc-card').forEach(card => {
      const id = card.dataset.id;
      if (!tourIdSet) {
        card.classList.remove('wpa-toc-in-tour', 'wpa-toc-dimmed');
      } else {
        const inTour = tourIdSet.has(id);
        card.classList.toggle('wpa-toc-in-tour', inTour);
        card.classList.toggle('wpa-toc-dimmed', !inTour);
      }
    });
  }

  exitTour() {
    this.activeTour = null;
    this.activeTourIndex = 0;

    const tourBar = document.getElementById('wpa-tour-bar');
    const tourSelect = document.getElementById('select-wpa-tour');
    if (tourBar) tourBar.style.display = 'none';
    if (tourSelect) tourSelect.value = '';

    kenoshaMap.clearTourRoute(true);
    this.applyTourSidebarStyling(null);

    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('tour');
      history.replaceState(null, '', url.toString());
    } catch (e) {}

    this.showToast('Guided Tour closed — exploring all Kenosha stops freely.', 2600);
  }

  truncate(str, maxLen = 100) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
  }

  showToast(message, duration = 3200) {
    const container = document.getElementById('wpa-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'wpa-toast';
    toast.innerHTML = `
      <div class="wpa-toast-stamp" aria-hidden="true">WIS.</div>
      <span class="wpa-toast-msg">${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }
}

// Initialize safely when DOM is ready
const startApp = () => {
  if (window.__greetingsApp) return;
  const app = new GreetingsApp();
  window.__greetingsApp = app;
  app.init();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
