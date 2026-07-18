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

  const schedules = {
    standard: {
      meeting: '08:00', depart: '08:10', sunagawa: '09:10', patchwork: '10:50', biei: '11:10',
      bluepond: '12:40', falls: '13:25', shikisai: '14:05', tomita: '15:05', arrival: '18:20'
    },
    premium: {
      meeting: '08:00', depart: '08:10', sunagawa: '09:10', patchwork: '10:50', biei: '11:20',
      bluepond: '12:50', falls: '13:35', shikisai: '14:15', tomita: '15:15', arrival: '18:30'
    }
  };

  let selectedVariant = 'standard';
  const routeMarkers = [];
  let mapInitialized = false;
  let leafletPromise = null;

  const stopTimeText = (stop, variant = selectedVariant) => {
    if (stop.timeKeys) return stop.timeKeys.map(key => schedules[variant][key]).join(' / ');
    return schedules[variant][stop.timeKey] || '';
  };

  const markerPopup = (stop, variant = selectedVariant) => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.query)}`;
    return `<strong>${stop.n}. ${stop.name}</strong><br><span>${stopTimeText(stop, variant)}</span><br><a href="${mapsUrl}" target="_blank" rel="noopener">Google 지도 열기</a>`;
  };

  const updateMapMarkerTimes = variant => {
    routeMarkers.forEach(({ marker, stop }) => marker.setPopupContent(markerPopup(stop, variant)));
  };

  // Tour variant switching only runs on the 8/12 page.
  const variantBtns = [...document.querySelectorAll('.variant-btn')];
  if (variantBtns.length) {
    const variantBadge = document.getElementById('variantBadge');
    const variantNote = document.getElementById('variantNote');
    const patchworkText = document.getElementById('patchworkText');
    const tourDuration = document.getElementById('tourDuration');

    const setVariant = variant => {
      selectedVariant = variant;
      variantBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.variant === variant));
      document.querySelectorAll('.schedule-time').forEach(el => {
        const value = schedules[variant][el.dataset.key];
        if (value) el.textContent = value;
      });
      if (variant === 'premium') {
        if (variantBadge) variantBadge.textContent = '프리미엄 기준';
        if (variantNote) variantNote.textContent = '프리미엄은 패치워크로드에서 하차해 사진 촬영과 프린트가 포함된 것으로 안내됩니다.';
        if (patchworkText) patchworkText.textContent = '프리미엄은 패치워크로드에서 하차해 풍경을 촬영하고 사진 프린트 안내를 받는 일정입니다.';
        if (tourDuration) tourDuration.textContent = '약 10시간 20분';
      } else {
        if (variantBadge) variantBadge.textContent = '스탠다드 기준';
        if (variantNote) variantNote.textContent = '스탠다드는 패치워크로드를 차창 관람하는 일정입니다.';
        if (patchworkText) patchworkText.textContent = '스탠다드는 버스 차창으로 비에이의 완만한 언덕과 농경지 풍경을 감상합니다.';
        if (tourDuration) tourDuration.textContent = '약 10시간 10분';
      }
      storage.setItem('sapporo-tour-variant', variant);
      updateMapMarkerTimes(variant);
    };

    variantBtns.forEach(btn => btn.addEventListener('click', () => setVariant(btn.dataset.variant)));
    setVariant(storage.getItem('sapporo-tour-variant') === 'premium' ? 'premium' : 'standard');
  }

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
        routeMarkers.push({ marker, stop });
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

  if (document.getElementById('routeMap')) {
    window.setTimeout(initMap, 120);
  }
})();
