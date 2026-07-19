(() => {
  const memoryStorage = new Map();
  const storage = (() => {
    try {
      const nativeStorage = window.localStorage;
      const testKey = '__sapporo_storage_test__';
      nativeStorage.setItem(testKey, '1');
      nativeStorage.removeItem(testKey);
      return nativeStorage;
    } catch (error) {
      return {
        getItem: key => memoryStorage.has(key) ? memoryStorage.get(key) : null,
        setItem: (key, value) => memoryStorage.set(key, String(value)),
        removeItem: key => memoryStorage.delete(key)
      };
    }
  })();

  // Font size controls
  const root = document.documentElement;
  let fontScale = Number(storage.getItem('sapporo-font-scale') || 1);
  fontScale = Math.min(1.3, Math.max(0.9, fontScale));
  root.style.setProperty('--font-scale', fontScale);
  const changeFont = delta => {
    fontScale = Math.round(Math.min(1.3, Math.max(0.9, fontScale + delta)) * 10) / 10;
    root.style.setProperty('--font-scale', fontScale);
    storage.setItem('sapporo-font-scale', String(fontScale));
  };
  document.getElementById('fontDown')?.addEventListener('click', () => changeFont(-0.1));
  document.getElementById('fontUp')?.addEventListener('click', () => changeFont(0.1));
  document.getElementById('printBtn')?.addEventListener('click', () => window.print());

  // Notes: saved locally in the browser, shared across all pages on the same site.
  document.querySelectorAll('[data-note-id]').forEach(area => {
    const key = 'sapporo-note-' + area.dataset.noteId;
    area.value = storage.getItem(key) || '';
    area.addEventListener('input', () => storage.setItem(key, area.value));
  });

  // Checklists: saved locally in the browser.
  document.querySelectorAll('[data-check-id]').forEach(box => {
    const group = box.closest('[data-check-group]')?.dataset.checkGroup || 'misc';
    const key = `sapporo-check-${group}-${box.dataset.checkId}`;
    box.checked = storage.getItem(key) === '1';
    box.addEventListener('change', () => storage.setItem(key, box.checked ? '1' : '0'));
  });

  const schedule = {
    meeting: '08:00', depart: '08:10', sunagawa: '09:10', patchwork: '10:50', biei: '11:20',
    bluepond: '12:50', falls: '13:35', shikisai: '14:15', tomita: '15:15', arrival: '18:30'
  };

  let mapInitialized = false;
  let cityMapInitialized = false;
  let leafletPromise = null;

  const stopTimeText = stop => {
    if (stop.timeKeys) return stop.timeKeys.map(key => schedule[key]).join(' / ');
    return schedule[stop.timeKey] || '';
  };

  const markerPopup = stop => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.query)}`;
    return `<strong>${stop.n}. ${stop.name}</strong><br><span>${stopTimeText(stop)}</span><br><a href="${mapsUrl}" target="_blank" rel="noopener">Google 지도 열기</a>`;
  };

  const loadLeaflet = () => {
    if (typeof L !== 'undefined') return Promise.resolve();
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      const timer = window.setTimeout(() => reject(new Error('Leaflet load timeout')), 7000);
      script.onload = () => {
        window.clearTimeout(timer);
        typeof L !== 'undefined' ? resolve() : reject(new Error('Leaflet unavailable'));
      };
      script.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('Leaflet load failed'));
      };
      document.head.append(css, script);
    });
    return leafletPromise;
  };



  const cityPlaces = [
    { code: 'N06', name: '삿포로역', lat: 43.068661, lng: 141.350755, query: 'Sapporo Station' },
    { code: 'N07', name: '오도리역', lat: 43.060279, lng: 141.354417, query: 'Odori Station Sapporo' },
    { code: 'N08', name: '스스키노역', lat: 43.055444, lng: 141.353236, query: 'Susukino Station' }
  ];
  const cityHotel = {
    name: '삿포로 그랜드 호텔',
    lat: 43.0626869,
    lng: 141.3509469,
    url: 'https://maps.app.goo.gl/L17A7geutvdbumHL9'
  };

  const showCityMapFallback = () => {
    const mapEl = document.getElementById('cityMap');
    const fallback = document.getElementById('cityMapFallback');
    if (mapEl) mapEl.style.display = 'none';
    if (fallback) fallback.style.display = 'block';
  };

  const initCityMap = async () => {
    if (cityMapInitialized) return;
    const mapEl = document.getElementById('cityMap');
    const fallback = document.getElementById('cityMapFallback');
    if (!mapEl || !fallback) return;
    try {
      await loadLeaflet();
      mapEl.style.display = 'block';
      fallback.style.display = 'none';
      const map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const stationLatLngs = [];
      cityPlaces.forEach(place => {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.query)}`;
        const icon = L.divIcon({
          className: 'leaflet-div-icon',
          html: `<div class="city-station-map-pin">${place.code}</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });
        L.marker([place.lat, place.lng], { icon })
          .addTo(map)
          .bindTooltip(place.name, { permanent: true, direction: 'right', offset: [12, 0], className: 'city-map-tooltip' })
          .bindPopup(`<strong>${place.name}</strong><br><span>${place.code} · 남북선 중심축</span><br><a href="${mapsUrl}" target="_blank" rel="noopener">Google 지도 열기</a>`);
        stationLatLngs.push([place.lat, place.lng]);
      });

      const hotelIcon = L.divIcon({
        className: 'leaflet-div-icon',
        html: '<div class="city-hotel-map-pin">🏨</div>',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      L.marker([cityHotel.lat, cityHotel.lng], { icon: hotelIcon, zIndexOffset: 500 })
        .addTo(map)
        .bindTooltip('우리 숙소', { permanent: true, direction: 'left', offset: [-12, 0], className: 'city-map-tooltip city-hotel-tooltip' })
        .bindPopup(`<strong>${cityHotel.name}</strong><br><span>삿포로역과 오도리역 사이</span><br><a href="${cityHotel.url}" target="_blank" rel="noopener">Google 지도 열기</a>`);

      L.polyline(stationLatLngs, { color: '#2d6265', weight: 6, opacity: 0.84 }).addTo(map);
      L.polyline([[cityHotel.lat, cityHotel.lng], [cityPlaces[1].lat, cityPlaces[1].lng]], {
        color: '#745ca6', weight: 3, opacity: 0.8, dashArray: '6 7'
      }).addTo(map);
      const allLatLngs = [...stationLatLngs, [cityHotel.lat, cityHotel.lng]];
      map.fitBounds(L.latLngBounds(allLatLngs), { paddingTopLeft: [58, 42], paddingBottomRight: [72, 42] });
      cityMapInitialized = true;
      window.setTimeout(() => map.invalidateSize(), 250);
    } catch (error) {
      console.warn('City map could not be initialized:', error);
      showCityMapFallback();
    }
  };


  const showMapFallback = () => {
    const mapEl = document.getElementById('routeMap');
    const fallback = document.getElementById('mapFallback');
    if (mapEl) mapEl.style.display = 'none';
    if (fallback) fallback.style.display = 'block';
  };

  const initMap = async () => {
    if (mapInitialized) return;
    const mapEl = document.getElementById('routeMap');
    const fallback = document.getElementById('mapFallback');
    if (!mapEl || !fallback) return;
    try {
      await loadLeaflet();
      mapEl.style.display = 'block';
      fallback.style.display = 'none';
      const stops = [
        { n: 1, name: '삿포로역 북쪽 출구', timeKeys: ['meeting', 'arrival'], lat: 43.0699, lng: 141.3508, query: 'Sapporo Station North Exit' },
        { n: 2, name: '스나가와 하이웨이 오아시스', timeKey: 'sunagawa', lat: 43.5429, lng: 141.9007, query: 'Sunagawa Highway Oasis' },
        { n: 3, name: '패치워크로드', timeKey: 'patchwork', lat: 43.6306, lng: 142.4283, query: 'Patchwork Road Biei' },
        { n: 4, name: '비에이역', timeKey: 'biei', lat: 43.5880, lng: 142.4570, query: 'Biei Station' },
        { n: 5, name: '청의 호수', timeKey: 'bluepond', lat: 43.4935, lng: 142.6141, query: 'Shirogane Blue Pond' },
        { n: 6, name: '흰수염폭포', timeKey: 'falls', lat: 43.4747, lng: 142.6392, query: 'Shirahige Waterfall Biei' },
        { n: 7, name: '사계채의 언덕', timeKey: 'shikisai', lat: 43.5291, lng: 142.4644, query: 'Shikisai no Oka' },
        { n: 8, name: '팜 토미타', timeKey: 'tomita', lat: 43.4194, lng: 142.4278, query: 'Farm Tomita' }
      ];
      const map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);
      const latlngs = [];
      stops.forEach(stop => {
        const icon = L.divIcon({
          className: 'leaflet-div-icon',
          html: `<div class="map-pin"><span>${stop.n}</span></div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 34]
        });
        const marker = L.marker([stop.lat, stop.lng], { icon }).addTo(map).bindPopup(markerPopup(stop));
        latlngs.push([stop.lat, stop.lng]);
      });
      const route = [...latlngs, latlngs[0]];
      L.polyline(route, { color: '#745ca6', weight: 4, opacity: 0.8, dashArray: '8 8' }).addTo(map);
      map.fitBounds(L.latLngBounds(latlngs), { padding: [24, 24] });
      mapInitialized = true;
      window.setTimeout(() => map.invalidateSize(), 250);
    } catch (error) {
      console.warn('Map could not be initialized:', error);
      showMapFallback();
    }
  };

  if (document.getElementById('cityMap')) {
    window.setTimeout(initCityMap, 120);
  }
  if (document.getElementById('routeMap')) {
    window.setTimeout(initMap, 120);
  }
})();
