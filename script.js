const manoloBarangays = [
  { name: "Agusan Canyon", lat: 8.32277, lng: 124.80991, note: "Rolling terrain near canyon edge; watch for fog in early morning." },
  { name: "Alae", lat: 8.4183, lng: 124.8125, note: "Sayre Highway junction; heavy cargo truck traffic." },
  { name: "Dahilayan", lat: 8.2167, lng: 124.8500, note: "High elevation & steep winding roads; frequent rain and thick fog." },
  { name: "Dalirig", lat: 8.3742, lng: 124.9014, note: "Along Sayre Highway; winding curves near Mangima." },
  { name: "Damilag", lat: 8.3522, lng: 124.8117, note: "High-density residential/plantation area; smooth paved roads." },
  { name: "Dicklum", lat: 8.37223, lng: 124.84917, note: "Accessible highway route; watch for local tricycle traffic." },
  { name: "Guilang-guilang", lat: 8.45626, lng: 125.04132, note: "Upland barangay; expect rough/unpaved sections during heavy rain." },
  { name: "Kalugmanan", lat: 8.27657, lng: 124.86074, note: "Upland route toward Dahilayan; cool climate and incline." },
  { name: "Lindaban", lat: 8.28642, lng: 124.84975, note: "Secondary rural roads; moderate slopes." },
  { name: "Lingion", lat: 8.39954, lng: 124.88821, note: "North of Poblacion; mix of concrete and barangay roads." },
  { name: "Lunocan", lat: 8.4321330, lng: 124.8397476, note: "Along Sayre Highway; fast-moving highway traffic." },
  { name: "Maluko", lat: 8.3847, lng: 124.9333, note: "Near Mangima Canyon/bridge; steep inclines and sharp curves." },
  { name: "Mambatangan", lat: 8.4333, lng: 124.8000, note: "Boundary area near CDO; watch for narrow interior lanes." },
  { name: "Mampayag", lat: 8.2621814, lng: 124.8309946, note: "Mid-elevation agricultural zone; moderate inclines." },
  { name: "Mantibugao", lat: 8.4500, lng: 124.8333, note: "Northern rural barangay; check weather before crossing low bridges." },
  { name: "Minsuro", lat: 8.4333, lng: 124.8833, note: "Hilly interior roads; slippery when wet." },
  { name: "San Miguel", lat: 8.3892787, lng: 124.8354203, note: "Close to town center; paved barangay access." },
  { name: "Sankanan", lat: 8.31661, lng: 124.85913, note: "Main route to Dahilayan; steady uphill climb." },
  { name: "Santiago", lat: 8.3500, lng: 124.9333, note: "Eastern upland barangay; rural road conditions." },
  { name: "Santo Niño", lat: 8.3917, lng: 124.8500, note: "Near Poblacion; flat to rolling paved roads." },
  { name: "Tankulan", lat: 8.3697, lng: 124.8644, note: "Town center & main commercial hub; busy market traffic." },
  { name: "Ticala", lat: 8.3417, lng: 124.8833, note: "Adjacent to Poblacion; accessible paved roads." }
];

const manoloBounds = L.latLngBounds([8.1800, 124.7600], [8.4850, 125.0600]);
const map = L.map('map', {
  center: [8.35, 124.92],
  zoom: 11,
  minZoom: 10,
  maxZoom: 17,
  zoomSnap: 0.25,
  maxBounds: manoloBounds,
  maxBoundsViscosity: 1.0
});

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors | Manolo Fortich Rider Guide'
}).addTo(map);
L.rectangle(manoloBounds, { color: '#15803d', weight: 3, fillOpacity: 0.04 }).addTo(map);
map.fitBounds(manoloBounds, { padding: [16, 16] });

let routeLayer = null;
let navHighlightTimeout = null;
const markersLayer = L.layerGroup().addTo(map);
const routeWaypointsLayer = L.layerGroup().addTo(map);
const originSelect = document.getElementById('originSelect');
const destSelect = document.getElementById('destSelect');

window.addEventListener('resize', () => map.invalidateSize());
window.addEventListener('load', () => {
  map.invalidateSize();
  map.fitBounds(manoloBounds, { padding: [16, 16] });
});

manoloBarangays.forEach((brgy, index) => {
  originSelect.add(new Option(brgy.name, index));
  destSelect.add(new Option(brgy.name, index));

  L.circleMarker([brgy.lat, brgy.lng], {
    radius: 6, fillColor: '#15803d', color: '#ffffff', weight: 2, opacity: 1, fillOpacity: 0.9
  })
    .addTo(markersLayer)
    .bindPopup(`<strong>Brgy. ${brgy.name}</strong><br><small>${brgy.note}</small><br><button type="button" onclick="quickWeather(${index})" style="margin-top:6px;padding:4px 8px;cursor:pointer;">Check Weather Here</button>`);
});

originSelect.value = 20;
destSelect.value = 2;


function setSheetState(expanded, hidden = false) {
  const sidebar = document.getElementById('sidebarPanel');
  const handle = document.querySelector('.mobile-sheet-handle');
  const hint = document.getElementById('sheetHint');
  sidebar.classList.toggle('sheet-hidden', hidden);
  sidebar.classList.toggle('expanded', !hidden && expanded);
  if (hidden || !expanded) sidebar.scrollTop = 0;
  handle.setAttribute('aria-expanded', String(!hidden && expanded));
  hint.innerText = expanded && !hidden ? 'Tap to collapse controls' : 'Tap to expand controls';
}

function toggleSheetExpand() {
  const isExpanded = !document.getElementById('sidebarPanel').classList.contains('expanded');
  setSheetState(isExpanded, false);
}

function mobileNav(tab) {
  document.querySelectorAll('.mobile-bottom-nav .nav-item').forEach((el) => el.classList.remove('active'));
  document.getElementById(`nav-${tab}`)?.classList.add('active');
  if (!document.querySelector('.app-container').classList.contains('mobile-mode')) return;

  if (tab === 'map') {
    setSheetState(false, true);
    highlightMenuSection(document.getElementById('mapWrapper'));
    setTimeout(() => map.invalidateSize(), 200);
    return;
  }

  setSheetState(true, false);
  const routeWeatherCard = document.getElementById('routeBarangaysCard');
  const destinationWeatherCard = document.getElementById('weatherInfo');
  const targetCard = tab === 'route'
    ? document.getElementById('card-route')
    : tab === 'weather'
      ? (routeWeatherCard.style.display !== 'none' ? routeWeatherCard : destinationWeatherCard.style.display !== 'none' ? destinationWeatherCard : document.getElementById('card-api'))
      : document.getElementById('card-api');

  if (targetCard) {
    targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    highlightMenuSection(targetCard);
  }
}

function highlightMenuSection(element) {
  document.querySelectorAll('.menu-highlight').forEach((section) => section.classList.remove('menu-highlight'));
  if (navHighlightTimeout !== null) window.clearTimeout(navHighlightTimeout);
  element.classList.add('menu-highlight');
  navHighlightTimeout = window.setTimeout(() => {
    element.classList.remove('menu-highlight');
    navHighlightTimeout = null;
  }, 1600);
}


function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('dark-theme', isDark);
  const button = document.getElementById('themeToggle');
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = `<span aria-hidden="true">${isDark ? '☀️' : '🌙'}</span>`;
}

function toggleTheme() {
  const theme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
  applyTheme(theme);
  localStorage.setItem('rider_guide_theme', theme);
}


const getWeatherApiKey = () => document.getElementById('apiKey').value.trim();

function hideWeatherPanels(message) {
  document.getElementById('weatherInfo').style.display = 'none';
  document.getElementById('routeBarangaysCard').style.display = 'none';
  document.getElementById('routeBarangaysList').innerHTML = '';
  routeWaypointsLayer.clearLayers();
  if (message) document.getElementById('apiStatus').innerText = message;
}

function saveApiKey() {
  const key = getWeatherApiKey();
  if (key) {
    localStorage.setItem('owm_api_key', key);
    document.getElementById('apiStatus').innerText = 'Status: API Key Saved ✅';
    document.getElementById('card-api').classList.remove('api-key-required');
  } else {
    localStorage.removeItem('owm_api_key');
    hideWeatherPanels('Weather is hidden until an API key is added.');
  }
}

function promptForWeatherApiKey() {
  const card = document.getElementById('card-api');
  card.classList.remove('api-key-required');
  void card.offsetWidth;
  card.classList.add('api-key-required');
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  window.setTimeout(() => card.classList.remove('api-key-required'), 2200);
}
window.addEventListener('DOMContentLoaded', () => {
  applyTheme(localStorage.getItem('rider_guide_theme') === 'dark' ? 'dark' : 'light');
  const savedKey = localStorage.getItem('owm_api_key');
  if (savedKey) {
    document.getElementById('apiKey').value = savedKey;
    document.getElementById('apiStatus').innerText = 'Status: API Key Loaded ✅';
  } else {
    document.getElementById('apiStatus').innerText = 'Weather is hidden until an API key is added.';
  }
});
const toRad = (deg) => (deg * Math.PI) / 180;

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getClosestRoutePoint(brgy, routeCoords) {
  let closestIndex = 0;
  let minDistance = Infinity;
  routeCoords.forEach(([rLat, rLng], index) => {
    const dist = getDistanceKm(brgy.lat, brgy.lng, rLat, rLng);
    if (dist < minDistance) {
      minDistance = dist;
      closestIndex = index;
    }
  });
  return { closestIndex, minDistance };
}

function findBarangaysAlongRoute(routeCoords, originBrgy, destBrgy) {
  return manoloBarangays
    .map((brgy) => {
      const { closestIndex, minDistance } = getClosestRoutePoint(brgy, routeCoords);
      const isOrigin = brgy.name === originBrgy.name;
      const isDest = brgy.name === destBrgy.name;
      if (!isOrigin && !isDest && minDistance > 0.5) return null;
      return {
        ...brgy,
        orderIndex: isOrigin ? -1 : isDest ? Infinity : closestIndex,
        role: isOrigin ? 'Origin' : isDest ? 'Destination' : 'Pass-through'
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}
const getRouteSteps = (route) => Array.isArray(route?.legs) ? route.legs.flatMap((leg) => Array.isArray(leg.steps) ? leg.steps : []) : [];

function getRouteRoadNames(route) {
  const names = [];
  getRouteSteps(route).forEach((step) => {
    if (step.name && !names.includes(step.name)) names.push(step.name);
  });
  return names;
}

const routeUsesMainRoad = (route) => getRouteSteps(route).some((step) =>
  /sayre|highway|\bhwy\b|national|\bah\s*26\b|\bn\s*\d+\b/i.test(`${step.name || ''} ${step.ref || ''}`)
);

const getEstimatedTravelSeconds = (route) => Number.isFinite(route?.duration) && route.duration >= 0
  ? route.duration
  : route.distance / (35 / 3.6);

function clearRouteLayers() {
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = null;
  routeWaypointsLayer.clearLayers();
}

function isValidLatLngPair(pt) {
  return Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]) && Math.abs(pt[0]) <= 180 && Math.abs(pt[1]) <= 90;
}
function renderRouteSummary(origin, dest, route) {
  document.getElementById('routeInfo').style.display = 'block';
  if (origin.name === dest.name) {
    document.getElementById('routeDist').innerText = '0.0 km';
    document.getElementById('routeTime').innerText = '0 mins (Same barangay)';
    document.getElementById('roadNote').innerText = `Pickup and drop-off are both in ${origin.name}.`;
    return;
  }

  const estimatedMinutes = Math.max(1, Math.round(getEstimatedTravelSeconds(route) / 60));
  const roadNames = getRouteRoadNames(route);
  const routeTypeNote = routeUsesMainRoad(route)
    ? 'Route includes a named main road.'
    : 'This route uses local roads; allow for steep, winding terrain.';

  document.getElementById('routeDist').innerText = `${(route.distance / 1000).toFixed(1)} km`;
  document.getElementById('routeTime').innerText = `~${estimatedMinutes} mins (road route)`;
  document.getElementById('roadNote').innerText = [
    routeTypeNote,
    `Route: ${origin.name} → ${dest.name}. Dashed lines connect each barangay to the nearest drivable road.`,
    `Roads: ${roadNames.length ? roadNames.join(' → ') : 'Some road sections are unnamed.'}`,
    `Pickup Note (${origin.name}): ${origin.note}`,
    `Destination Note (${dest.name}): ${dest.note}`
  ].join('\n');
}
async function calculateRoute() {
  const origin = manoloBarangays[originSelect.value];
  const dest = manoloBarangays[destSelect.value];
  const hasWeatherApiKey = Boolean(getWeatherApiKey());

  if (!hasWeatherApiKey) {
    hideWeatherPanels('Weather is hidden until an API key is added.');
    promptForWeatherApiKey();
  } else {
    hideWeatherPanels();
  }

  clearRouteLayers();

  if (origin.name === dest.name) {
    routeLayer = L.circleMarker([origin.lat, origin.lng], {
      radius: 8, color: '#ffffff', weight: 3, fillColor: '#166534', fillOpacity: 1
    }).addTo(map);
    map.setView([origin.lat, origin.lng], Math.max(map.getZoom(), 14));
    renderRouteSummary(origin, dest, null);
    if (hasWeatherApiKey) {
      await renderPassedBarangaysWeather([{ ...dest, role: 'Origin & Destination' }]);
      await fetchWeather(dest);
    }
    return;
  }

  document.getElementById('routeInfo').style.display = 'block';
  document.getElementById('routeDist').innerText = '-- km';
  document.getElementById('routeTime').innerText = '-- mins';
  document.getElementById('roadNote').innerText = 'Finding a road route...';

  let route, coords, snappedOrigin, snappedDestination;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const coordsParam = `${origin.lng},${origin.lat};${dest.lng},${dest.lat}`;
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordsParam}?radiuses=1000;1000&overview=full&geometries=geojson&steps=true&alternatives=3`;
    let res;
    try {
      res = await fetch(osrmUrl, { signal: controller.signal });
    } finally {
      window.clearTimeout(timeout);
    }
    if (!res.ok) throw new Error(`Routing service returned status ${res.status}.`);

    const data = await res.json();
    if (data?.code !== 'Ok' || !Array.isArray(data.routes) || !data.routes.length) {
      throw new Error(data?.message || 'No drivable road route was found between these barangays.');
    }
    if (!Array.isArray(data.waypoints) || data.waypoints.length !== 2) {
      throw new Error('The routing service did not return snapped locations for the selected barangays.');
    }

    const [oLoc, dLoc] = [data.waypoints[0].location, data.waypoints[1].location];
    if (!isValidLatLngPair(oLoc) || !isValidLatLngPair(dLoc)) {
      throw new Error('The routing service returned invalid snapped locations.');
    }
    snappedOrigin = [oLoc[1], oLoc[0]];
    snappedDestination = [dLoc[1], dLoc[0]];

    const validRoutes = data.routes.filter((c) =>
      c && Number.isFinite(c.distance) && c.distance > 0 &&
      Array.isArray(c.geometry?.coordinates) && c.geometry.coordinates.length >= 2 &&
      c.geometry.coordinates.every(isValidLatLngPair)
    );
    if (!validRoutes.length) throw new Error('The routing service returned no valid road geometry.');

    const preferredDahilayanRoute = origin.name === 'Kalugmanan' && dest.name === 'Dahilayan'
      ? validRoutes.find((c) => getRouteRoadNames(c).some((name) => /sankanan.*kalugmanan|kalugmanan.*sankanan/i.test(name)))
      : undefined;

    route = preferredDahilayanRoute || validRoutes.reduce((fastest, c) =>
      getEstimatedTravelSeconds(c) < getEstimatedTravelSeconds(fastest) ? c : fastest
    );
    coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  } catch (error) {
    const message = error?.name === 'AbortError'
      ? 'Routing request timed out. Please try again.'
      : (error?.message || 'An unexpected routing error occurred.');
    document.getElementById('roadNote').innerText = `Road route unavailable: ${message}`;
    return;
  }

  const originPoint = [origin.lat, origin.lng];
  const destinationPoint = [dest.lat, dest.lng];
  const routeGroup = L.featureGroup([
    L.polyline(coords, { color: '#15803d', weight: 5 }),
    L.circleMarker(originPoint, { radius: 8, color: '#ffffff', weight: 2, fillColor: '#16a34a', fillOpacity: 1 }).bindPopup(`Pickup: ${origin.name}`),
    L.circleMarker(destinationPoint, { radius: 8, color: '#ffffff', weight: 2, fillColor: '#14532d', fillOpacity: 1 }).bindPopup(`Drop-off: ${dest.name}`)
  ]);

  if (getDistanceKm(origin.lat, origin.lng, snappedOrigin[0], snappedOrigin[1]) > 0.01) {
    routeGroup.addLayer(L.polyline([originPoint, snappedOrigin], { color: '#a3e635', weight: 4, dashArray: '6 6' }).bindTooltip('Pickup access to nearest drivable road'));
  }
  if (getDistanceKm(dest.lat, dest.lng, snappedDestination[0], snappedDestination[1]) > 0.01) {
    routeGroup.addLayer(L.polyline([snappedDestination, destinationPoint], { color: '#a3e635', weight: 4, dashArray: '6 6' }).bindTooltip('Nearest drivable road to drop-off'));
  }

  routeLayer = routeGroup.addTo(map);
  map.fitBounds(routeLayer.getBounds(), { padding: [45, 45] });
  renderRouteSummary(origin, dest, route);

  const passedBarangays = findBarangaysAlongRoute(coords, origin, dest);
  if (hasWeatherApiKey) {
    const arrivalAt = new Date(Date.now() + getEstimatedTravelSeconds(route) * 1000);
    await Promise.all([
      renderPassedBarangaysWeather(passedBarangays, route, coords),
      fetchArrivalWeather(dest, arrivalAt)
    ]);
  }
}
function formatWeatherLocalDateTime(timestampSeconds, timezoneOffsetSeconds, sliceStart = 0) {
  return new Date((timestampSeconds + timezoneOffsetSeconds) * 1000)
    .toISOString()
    .slice(sliceStart, 16)
    .replace('T', ' ');
}

async function fetchOwmJson(endpoint, barangay) {
  const apiKey = getWeatherApiKey();
  if (!apiKey) throw new Error('An OpenWeatherMap API key is required to load weather.');
  const url = `https://api.openweathermap.org/data/2.5/${endpoint}?lat=${barangay.lat}&lon=${barangay.lng}&units=metric&appid=${apiKey}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(response.status === 401 ? 'Invalid OpenWeatherMap API key.' : `Weather service returned status ${response.status}.`);
  }
  return response.json();
}

async function getBarangayWeatherData(barangay) {
  const data = await fetchOwmJson('weather', barangay);
  return {
    temp: data.main.temp.toFixed(1),
    desc: data.weather[0].description,
    wind: data.wind.speed,
    icon: data.weather[0].icon,
    main: data.weather[0].main,
    observedAt: formatWeatherLocalDateTime(data.dt, data.timezone, 11)
  };
}

async function getArrivalWeatherForecast(barangay, arrivalAt) {
  const data = await fetchOwmJson('forecast', barangay);
  if (!data?.city || !Number.isFinite(data.city.timezone) || !Array.isArray(data.list)) {
    throw new Error('Weather service returned no usable arrival forecast.');
  }

  const forecasts = data.list.filter((item) =>
    Number.isFinite(item.dt) &&
    Number.isFinite(item.main?.temp) &&
    typeof item.weather?.[0]?.main === 'string' &&
    typeof item.weather?.[0]?.description === 'string' &&
    typeof item.weather?.[0]?.icon === 'string' &&
    Number.isFinite(item.wind?.speed)
  );
  if (!forecasts.length) throw new Error('Weather service returned no usable arrival forecast.');

  const arrivalTimestamp = Math.floor(arrivalAt.getTime() / 1000);
  const latestTimestamp = Math.max(...forecasts.map((item) => item.dt));
  if (arrivalTimestamp > latestTimestamp + 90 * 60) {
    throw new Error('Estimated arrival is outside the available 5-day weather forecast.');
  }

  const forecast = forecasts.reduce((closest, item) =>
    Math.abs(item.dt - arrivalTimestamp) < Math.abs(closest.dt - arrivalTimestamp) ? item : closest
  );
  const tz = data.city.timezone;

  return {
    temp: forecast.main.temp.toFixed(1),
    desc: forecast.weather[0].description,
    wind: forecast.wind.speed,
    icon: forecast.weather[0].icon,
    main: forecast.weather[0].main,
    observedAt: formatWeatherLocalDateTime(forecast.dt, tz),
    arrivalAt: formatWeatherLocalDateTime(arrivalTimestamp, tz)
  };
}

function getWeatherSeverity(w) {
  if (w.main === 'Thunderstorm' || w.main === 'Rain' || w.wind > 10) {
    return { level: 'danger', badgeClass: 'wp-danger', label: '🚨 Wet / Slippery Road' };
  }
  if (w.main === 'Drizzle' || w.main === 'Mist' || w.main === 'Fog') {
    return { level: 'caution', badgeClass: 'wp-caution', label: '⚠️ Low Visibility / Mist' };
  }
  return { level: 'safe', badgeClass: '', label: '✅ Clear Road Conditions' };
}

function displayWeatherUI(w, brgyName) {
  const isArrival = Boolean(w.arrivalAt);
  document.getElementById('weatherInfo').style.display = 'block';
  document.getElementById('weatherComparison').style.display = 'none';
  document.getElementById('weatherTitle').innerText = isArrival ? '🌦️ Weather at Estimated Arrival' : '🌦️ Current Destination Weather';
  document.getElementById('weatherTemp').innerText = `${w.temp}°C`;
  document.getElementById('weatherDesc').innerText = `${brgyName}: ${w.desc}`;
  document.getElementById('weatherTimeLabel').innerText = isArrival ? 'Forecast for (local):' : 'Observed at (local):';
  document.getElementById('weatherObservedAt').innerText = w.observedAt;
  document.getElementById('weatherArrivalRow').style.display = isArrival ? 'flex' : 'none';
  if (isArrival) document.getElementById('weatherArrivalAt').innerText = w.arrivalAt;
  document.getElementById('weatherWind').innerText = `${w.wind} m/s`;
  document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${w.icon}@2x.png`;

  const advisory = document.getElementById('riderAdvisory');
  const sev = getWeatherSeverity(w);
  advisory.className = `advisory ${sev.level}`;
  const messages = {
    danger: '🚨 Rider Advisory: Wet/Slippery roads! Wear rain gear and reduce speed on curves.',
    caution: '⚠️ Rider Advisory: Low visibility/mist. Turn on headlights and keep safe braking distance.',
    safe: '✅ Rider Advisory: Good road visibility and safe riding conditions.'
  };
  advisory.innerText = messages[sev.level];
}
async function fetchWeather(barangay) {
  if (!getWeatherApiKey()) return hideWeatherPanels('Weather is hidden until an API key is added.');
  const weatherInfo = document.getElementById('weatherInfo');
  weatherInfo.style.display = 'block';
  document.getElementById('weatherDesc').innerText = 'Loading current weather...';
  try {
    displayWeatherUI(await getBarangayWeatherData(barangay), barangay.name);
  } catch (error) {
    weatherInfo.style.display = 'none';
    document.getElementById('apiStatus').innerText = `Weather unavailable: ${error.message}`;
  }
}

async function fetchArrivalWeather(barangay, arrivalAt) {
  const weatherInfo = document.getElementById('weatherInfo');
  weatherInfo.style.display = 'block';
  document.getElementById('weatherTitle').innerText = '🌦️ Weather at Estimated Arrival';
  document.getElementById('weatherDesc').innerText = 'Loading current weather and arrival forecast...';
  try {
    const [current, forecast] = await Promise.all([
      getBarangayWeatherData(barangay),
      getArrivalWeatherForecast(barangay, arrivalAt)
    ]);
    displayWeatherUI(forecast, barangay.name);
    const comparison = document.getElementById('weatherComparison');
    comparison.style.display = 'grid';
    document.getElementById('weatherCurrentSummary').innerHTML = `${current.temp}°C — ${current.desc}<br>Wind ${current.wind} m/s`;
    document.getElementById('weatherArrivalSummary').innerHTML = `${forecast.temp}°C — ${forecast.desc}<br>Arrival ${forecast.arrivalAt}`;
  } catch (error) {
    weatherInfo.style.display = 'none';
    document.getElementById('apiStatus').innerText = `Arrival forecast unavailable: ${error?.message || 'Unexpected weather service error.'}`;
  }
}

function quickWeather(index) {
  destSelect.value = index;
  fetchWeather(manoloBarangays[index]);
}
async function renderPassedBarangaysWeather(barangays, route = null, routeCoords = null) {
  const card = document.getElementById('routeBarangaysCard');
  const listEl = document.getElementById('routeBarangaysList');
  const countEl = document.getElementById('passedCount');

  if (!getWeatherApiKey()) return hideWeatherPanels('Weather is hidden until an API key is added.');

  card.style.display = 'block';
  countEl.innerText = barangays.length;
  listEl.innerHTML = '<small>Loading weather along route...</small>';

  try {
    const routeSeconds = route ? getEstimatedTravelSeconds(route) : 0;
    const hasRouteCoords = route && Array.isArray(routeCoords) && routeCoords.length > 1;
    const results = await Promise.all(
      barangays.map(async (brgy) => {
        if (!hasRouteCoords) return { brgy, weather: await getBarangayWeatherData(brgy), arrivalAt: null };
        const { closestIndex } = getClosestRoutePoint(brgy, routeCoords);
        const arrivalAt = new Date(Date.now() + routeSeconds * (closestIndex / (routeCoords.length - 1)) * 1000);
        return { brgy, weather: await getArrivalWeatherForecast(brgy, arrivalAt), arrivalAt };
      })
    );

    listEl.innerHTML = '';
    routeWaypointsLayer.clearLayers();

    results.forEach(({ brgy, weather, arrivalAt }, idx) => {
      const stepNum = idx + 1;
      const severity = getWeatherSeverity(weather);
      const timeText = arrivalAt ? `Estimated at ${weather.arrivalAt}` : `Observed at ${weather.observedAt} local time`;

      const item = document.createElement('div');
      item.className = `brgy-weather-item status-${severity.level}`;
      item.innerHTML = `
        <div class="brgy-item-header">
          <span class="brgy-step-title">${stepNum}. Brgy. ${brgy.name}</span>
          <span class="brgy-role-tag">${brgy.role}</span>
        </div>
        <div class="brgy-item-weather">
          <div class="brgy-weather-left">
            <img src="https://openweathermap.org/img/wn/${weather.icon}.png" alt="${weather.desc}">
            <span>${weather.desc} • Wind ${weather.wind} m/s</span>
          </div>
          <span class="brgy-temp-pill">${weather.temp}°C</span>
        </div>
        <small>${timeText}</small>
        <div class="brgy-item-note">${severity.label} — ${brgy.note}</div>
      `;
      listEl.appendChild(item);

      const wpIcon = L.divIcon({
        className: '',
        html: `<div class="route-wp-badge ${severity.badgeClass}">${stepNum}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      L.marker([brgy.lat, brgy.lng], { icon: wpIcon })
        .bindPopup(`<strong>Stop #${stepNum}: Brgy. ${brgy.name} (${brgy.role})</strong><br>🌡️ <b>${weather.temp}°C</b> — ${weather.desc}<br>🕒 ${timeText}<br>💨 Wind: ${weather.wind} m/s<br><small>${severity.label}</small>`)
        .addTo(routeWaypointsLayer);
    });
  } catch {
    listEl.innerHTML = '<small style="color:#dc2626;">Could not load route weather. Check your API key.</small>';
  }
}