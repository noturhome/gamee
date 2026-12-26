/*
 * LIL NASTY · НОЧНОЙ ЭФИР
 * Логика «телевизора»: каналы, программы, случайный эфир, подбор по настроению,
 * звук, переключение питания и клавиатура.
 */
(() => {
  'use strict';

  const DATA = window.NIGHT_SHOW;
  if (!DATA || !Array.isArray(DATA.channels)) return;

  const CHANNELS = DATA.channels;
  const QUIZ = Array.isArray(DATA.quiz) ? DATA.quiz : [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const pad2 = (number) => String(number).padStart(2, '0');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));

  const hexToRgb = (hex) => {
    let value = String(hex).replace('#', '');
    if (value.length === 3) value = value.split('').map((part) => part + part).join('');
    const number = parseInt(value, 16);
    return `${(number >> 16) & 255} ${(number >> 8) & 255} ${number & 255}`;
  };

  const plural = (count, forms) => {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
    return forms[2];
  };
  const formatCount = (count) => `${count} ${plural(count, ['игра', 'игры', 'игр'])}`;
  const steamHeroUrl = (steamId) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${encodeURIComponent(steamId)}/library_hero.jpg`;
  const steamPosterUrl = (steamId) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${encodeURIComponent(steamId)}/library_600x900_2x.jpg`;
  const assetKeyFor = (game) => game.asset || game.steamId || encodeURIComponent(game.name);
  const gameStoreUrl = (game) => game.url || (game.steamId ? `https://store.steampowered.com/app/${encodeURIComponent(game.steamId)}/` : '');
  const gameLinkLabel = (game) => game.linkLabel || (game.url ? 'Открыть сайт' : 'Смотреть в Steam');
  const RADIO_VOLUME_KEY = 'lil-nasty-radio-volume';
  const RADIO_STATION_KEY = 'lil-nasty-radio-station';
  const RADIO_STATIONS = {
    datamosh: {
      id: 'datamosh',
      name: 'DATAMOSH RADIO',
      stream: 'https://radio.datamosh.ru/listen/datamosh_radio/radio.mp3',
      meta: 'https://radio.datamosh.ru/api/nowplaying/1',
      site: 'https://datamosh.ru/radio',
      media: 'живой поток · 192 kbps',
      parseMeta(data) {
        const now = data && data.now_playing;
        const song = now && now.song ? now.song : null;
        if (!song) return null;
        return {
          title: String(song.title || song.text || '').trim(),
          artist: String(song.artist || '').trim(),
          extra: now.playlist ? String(now.playlist).trim() : '',
          art: typeof song.art === 'string' && song.art.indexOf('https://') === 0 ? song.art : ''
        };
      }
    },
    plaza: {
      id: 'plaza',
      name: 'PLAZA.ONE',
      stream: 'https://radio.plaza.one/mp3',
      meta: 'https://api.plaza.one/status',
      site: 'https://plaza.one/',
      media: 'живой поток · 128 kbps',
      parseMeta(data) {
        const song = data && data.song ? data.song : null;
        if (!song) return null;
        const artwork = song.artwork_src || song.artwork_sm_src || '';
        return {
          title: String(song.title || '').trim(),
          artist: String(song.artist || '').trim(),
          extra: song.album ? String(song.album).trim() : '',
          art: typeof artwork === 'string' && artwork.indexOf('https://') === 0 ? artwork : ''
        };
      }
    }
  };

  const el = {
    root: document.documentElement,
    tv: $('#tv'),
    tvScreen: $('#tvScreen'),
    screenLive: $('#screenLive'),
    gameArt: $('#gameArt'),
    osdNum: $('#osdNum'),
    osdName: $('#osdName'),
    osdClock: $('#osdClock'),
    gameLabel: $('#gameLabel'),
    gameCounter: $('#gameCounter'),
    gameTitle: $('#gameTitle'),
    gameDesc: $('#gameDesc'),
    steamLink: $('#steamLink'),
    steamLinkLabel: $('#steamLinkLabel'),
    prevBtn: $('#prevBtn'),
    nextBtn: $('#nextBtn'),
    powerBtn: $('#powerBtn'),
    standbyBtn: $('#standbyBtn'),
    channelDeck: $('#channelDeck'),
    guideNum: $('#guideNum'),
    guideMeta: $('#guideMeta'),
    guideCount: $('#guideCount'),
    guideTagline: $('#guideTagline'),
    guideList: $('#guideList'),
    randomBtn: $('#randomBtn'),
    quizBtn: $('#quizBtn'),
    soundToggle: $('#soundToggle'),
    soundText: $('#soundText'),
    radioChip: $('#radioChip'),
    radioTrigger: $('#radioTrigger'),
    radioPanel: $('#radioPanel'),
    radioChipName: $('#radioChipName'),
    radioStationLink: $('#radioStationLink'),
    radioToggle: $('#radioToggle'),
    radioVolume: $('#radioVolume'),
    radioAudio: $('#radioAudio'),
    radioTrack: $('#radioTrack'),
    radioArtist: $('#radioArtist'),
    radioArt: $('#radioArt'),
    radioStatus: $('#radioStatus'),
    garland: $('#garland'),
    garlandToggle: $('#garlandToggle'),
    garlandToggleText: $('#garlandToggleText'),
    srStatus: $('#srStatus'),
    footerYear: $('#footerYear'),
    quizDialog: $('#quizDialog'),
    quizContent: $('#quizContent'),
    quizClose: $('#quizClose'),
    canvas: $('#staticCanvas')
  };

  if (!el.tv || !el.channelDeck || !el.quizDialog) return;

  const state = {
    channelIndex: 0,
    gameIndex: 0,
    lastByChannel: {},
    isOn: true,
    soundOn: false,
    surfing: null
  };

  const quizState = {
    step: 0,
    answers: [],
    result: null,
    timer: null,
    locked: false
  };

  const preloadedHeroes = new Set();
  const currentChannel = () => CHANNELS[state.channelIndex];
  const currentGame = () => currentChannel().games[state.gameIndex];

  const radio = {
    stationId: 'datamosh',
    playing: false,
    loading: false,
    error: false,
    started: false,
    metaLoaded: false,
    pollTimer: null,
    connectTimer: null,
    volume: 55
  };

  /* ================= Цвета и отрисовка ================= */

  function applyRootColor(channel) {
    el.root.style.setProperty('--ch', channel.color);
    el.root.style.setProperty('--ch-ink', channel.ink);
    el.root.style.setProperty('--ch-rgb', hexToRgb(channel.color));
  }

  function buildChannelTabs() {
    el.channelDeck.innerHTML = CHANNELS.map((channel, index) => {
      const rgb = hexToRgb(channel.color);
      return [
        `<button type="button" class="channel-tab" data-channel-index="${index}"`,
        ` style="--tab-color:${channel.color};--tab-ink:${channel.ink};--tab-rgb:${rgb}"`,
        ` aria-pressed="false" aria-label="Канал ${escapeHtml(channel.num)} ${escapeHtml(channel.name)}, ${formatCount(channel.games.length)}"`,
        ` aria-keyshortcuts="${index + 1}">`,
        `<span class="channel-tab__num">${escapeHtml(channel.num)}</span>`,
        `<span class="channel-tab__name">${escapeHtml(channel.name)}</span>`,
        `<span class="channel-tab__count">${formatCount(channel.games.length)}</span>`,
        '</button>'
      ].join('');
    }).join('');
  }

  function renderGuide(channel) {
    el.guideNum.textContent = channel.num;
    el.guideMeta.textContent = `канал ${channel.num} · ${channel.name.toLowerCase()}`;
    el.guideCount.textContent = formatCount(channel.games.length);
    el.guideTagline.textContent = channel.tagline;
    el.guideList.innerHTML = channel.games.map((game, index) => [
      '<li>',
      `<button type="button" class="guide__item" data-guide-index="${index}" title="${escapeHtml(game.name)}">`,
      `<span class="guide__num">${pad2(index + 1)}</span>`,
      `<span class="guide__name">${escapeHtml(game.name)}</span>`,
      '<span class="guide__eq" aria-hidden="true"><i></i><i></i><i></i></span>',
      '</button>',
      '</li>'
    ].join('')).join('');
    syncGuideActive(channel);
  }

  function syncGuideActive(channel) {
    if (!channel || channel !== currentChannel()) return;
    $$('.guide__item', el.guideList).forEach((item) => {
      const active = Number(item.dataset.guideIndex) === state.gameIndex;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
  }

  function paintGame(channel, gameIndex) {
    const game = channel.games[gameIndex];
    if (!game) return;
    const artKey = assetKeyFor(game);
    el.gameArt.dataset.steamId = game.steamId || '';
    el.gameArt.dataset.steamKind = 'hero';
    el.gameArt.dataset.fallbackApplied = '';
    el.gameArt.src = `assets/games/${encodeURIComponent(artKey)}-hero.webp`;
    el.gameArt.alt = '';
    el.osdNum.textContent = channel.num;
    el.osdName.textContent = channel.name;
    el.gameLabel.textContent = channel.en;
    el.gameCounter.textContent = `${pad2(gameIndex + 1)} / ${pad2(channel.games.length)}`;
    el.gameTitle.textContent = game.name;
    el.gameTitle.classList.toggle('is-long', game.name.length > 19);
    el.gameDesc.textContent = game.desc;
    const href = gameStoreUrl(game);
    if (href) {
      const label = gameLinkLabel(game);
      el.steamLink.hidden = false;
      el.steamLink.href = href;
      if (el.steamLinkLabel) el.steamLinkLabel.textContent = label;
      el.steamLink.setAttribute('aria-label', `${label}: ${game.name} — откроется в новой вкладке`);
    } else {
      el.steamLink.hidden = true;
      el.steamLink.removeAttribute('href');
      el.steamLink.setAttribute('aria-label', '');
    }
  }

  function syncUi(channel, gameIndex) {
    $$('.channel-tab', el.channelDeck).forEach((tab, index) => {
      const active = index === state.channelIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });

    syncGuideActive(channel);
  }

  /* ================= Переключатели телевизора ================= */

  let staticRaf = null;
  let staticUntil = 0;
  let staticContext = null;
  if (el.canvas && typeof el.canvas.getContext === 'function') {
    staticContext = el.canvas.getContext('2d', { alpha: false });
  }

  function drawStaticFrame(now) {
    if (!staticRaf || !staticContext) return;
    if (now >= staticUntil) {
      staticRaf = null;
      el.tvScreen.classList.remove('is-tuning');
      return;
    }
    const width = el.canvas.width;
    const height = el.canvas.height;
    const frame = staticContext.createImageData(width, height);
    const pixels = frame.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const value = 28 + ((Math.random() * 226) | 0);
      pixels[i] = value;
      pixels[i + 1] = value;
      pixels[i + 2] = value;
      pixels[i + 3] = 255;
    }
    staticContext.putImageData(frame, 0, 0);
    staticRaf = requestAnimationFrame(drawStaticFrame);
  }

  function flashStatic(duration = 360) {
    if (reducedMotion.matches || !staticContext) return;
    el.tvScreen.classList.add('is-tuning');
    staticUntil = performance.now() + duration;
    if (!staticRaf) staticRaf = requestAnimationFrame(drawStaticFrame);
  }

  function stopStatic() {
    if (staticRaf) cancelAnimationFrame(staticRaf);
    staticRaf = null;
    staticUntil = 0;
    el.tvScreen.classList.remove('is-tuning');
  }

  /* ================= Звук (синтезируется прямо в браузере) ================= */

  let audioContext = null;

  function getAudio() {
    if (!state.soundOn) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      if (!audioContext) audioContext = new AudioCtor();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      return audioContext;
    } catch (error) {
      return null;
    }
  }

  function playBlip(frequency = 520, durationMs = 55, level = 0.02) {
    const audio = getAudio();
    if (!audio) return;
    try {
      const now = audio.currentTime;
      const duration = durationMs / 1000;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(level, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    } catch (error) { /* звук — необязательная роскошь */ }
  }

  function playStaticSound(durationMs = 250, level = 0.035) {
    const audio = getAudio();
    if (!audio) return;
    try {
      const length = Math.max(1, Math.floor((audio.sampleRate * durationMs) / 1000));
      const buffer = audio.createBuffer(1, length, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length) * level;
      }
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      filter.type = 'highpass';
      filter.frequency.value = 900;
      gain.gain.value = 0.7;
      source.buffer = buffer;
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start();
    } catch (error) { /* тишина тоже звучит неплохо */ }
  }

  function updateSoundUi() {
    el.soundToggle.setAttribute('aria-pressed', String(state.soundOn));
    el.soundText.textContent = state.soundOn ? 'тв-звук вкл' : 'тв-звук выкл';
    const label = state.soundOn ? 'Выключить звуки телевизора: помехи и щелчки' : 'Включить звуки телевизора: помехи и щелчки';
    el.soundToggle.setAttribute('aria-label', label);
    el.soundToggle.title = label;
  }

  /* ================= РАДИО В ШАПКЕ: DATAMOSH / PLAZA.ONE ================= */

  function getCurrentRadioStation() {
    return RADIO_STATIONS[radio.stationId] || RADIO_STATIONS.datamosh;
  }

  function getStoredRadioVolume() {
    try {
      const raw = window.localStorage.getItem(RADIO_VOLUME_KEY);
      if (raw !== null && raw !== '') {
        const stored = Number(raw);
        if (Number.isFinite(stored)) return Math.min(100, Math.max(0, stored));
      }
    } catch (error) { /* локальное хранилище может быть недоступно — не страшно */ }
    return 55;
  }

  function getStoredRadioStation() {
    try {
      const stored = window.localStorage.getItem(RADIO_STATION_KEY);
      if (stored && RADIO_STATIONS[stored]) return stored;
    } catch (error) { /* ignore */ }
    return 'datamosh';
  }

  function setRadioVolume(value, options = {}) {
    const volume = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
    radio.volume = volume;
    if (el.radioAudio) el.radioAudio.volume = volume / 100;
    if (el.radioVolume) {
      el.radioVolume.value = String(volume);
      el.radioVolume.style.setProperty('--vol', `${volume}%`);
    }
    if (!options.silent) {
      try { window.localStorage.setItem(RADIO_VOLUME_KEY, String(volume)); } catch (error) { /* ignore */ }
    }
  }

  function updateRadioUi() {
    if (!el.radioChip) return;
    const station = getCurrentRadioStation();
    el.radioChip.classList.toggle('is-playing', radio.playing);
    el.radioChip.classList.toggle('is-loading', radio.loading);
    el.radioChip.classList.toggle('is-error', radio.error);
    el.radioToggle.setAttribute('aria-pressed', String(radio.playing));

    let toggleLabel = `Включить ${station.name}`;
    if (radio.loading) toggleLabel = `Остановить подключение к ${station.name}`;
    else if (radio.playing) toggleLabel = `Поставить ${station.name} на паузу`;
    el.radioToggle.setAttribute('aria-label', toggleLabel);
    el.radioToggle.title = toggleLabel;

    let status = 'фоновое радио';
    if (radio.error) status = 'радио не отвечает — нажми ещё раз';
    else if (radio.loading) status = 'подключаемся к эфиру…';
    else if (radio.playing) status = 'сейчас в радиоэфире';
    else if (radio.started) status = 'радио на паузе';
    else if (radio.metaLoaded) status = 'сейчас в радиоэфире';
    if (el.radioStatus.textContent !== status) el.radioStatus.textContent = status;
  }

  function syncStationTabs() {
    $$('.radio-station-tab', el.radioChip).forEach((tab) => {
      const active = tab.dataset.station === radio.stationId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
  }

  function applyStationUi() {
    const station = getCurrentRadioStation();
    if (el.radioChipName) el.radioChipName.textContent = station.name;
    if (el.radioTrigger) {
      el.radioTrigger.setAttribute('aria-label', `${station.name} — открыть пульт радио`);
      el.radioTrigger.title = 'Пульт радио: наведи или нажми';
    }
    if (el.radioStationLink) {
      el.radioStationLink.href = station.site;
      el.radioStationLink.setAttribute('aria-label', `Открыть сайт ${station.name}`);
      el.radioStationLink.title = `Открыть сайт ${station.name}`;
    }
    syncStationTabs();
  }

  function setRadioPanelOpen(open) {
    if (!el.radioChip) return;
    el.radioChip.classList.toggle('is-open', open);
    if (el.radioTrigger) el.radioTrigger.setAttribute('aria-expanded', String(open));
  }

  function resetRadioMetaDisplay() {
    radio.metaLoaded = false;
    if (el.radioTrack) {
      el.radioTrack.textContent = 'настраиваем волну…';
      el.radioTrack.title = '';
    }
    if (el.radioArtist) {
      el.radioArtist.textContent = getCurrentRadioStation().media;
      el.radioArtist.title = '';
    }
    if (el.radioArt) {
      el.radioArt.hidden = true;
      el.radioArt.removeAttribute('src');
    }
  }

  function stopRadioMetaPolling() {
    if (radio.pollTimer) {
      clearInterval(radio.pollTimer);
      radio.pollTimer = null;
    }
  }

  let radioMetaSequence = 0;
  async function refreshRadioMeta() {
    if (!el.radioTrack) return;
    const station = getCurrentRadioStation();
    const sequence = ++radioMetaSequence;
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(station.meta, {
        signal: controller.signal,
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (sequence !== radioMetaSequence) return;
      const parsed = station.parseMeta(data);
      if (!parsed || (!parsed.title && !parsed.artist)) throw new Error('Нет данных о треке');

      const title = parsed.title || station.name;
      const artist = parsed.artist || parsed.extra || station.media;
      el.radioTrack.textContent = title;
      el.radioArtist.textContent = artist;
      el.radioTrack.title = title;
      el.radioArtist.title = artist;

      if (parsed.art) {
        if (el.radioArt.getAttribute('src') !== parsed.art) {
          el.radioArt.hidden = true;
          el.radioArt.src = parsed.art;
        }
      } else {
        el.radioArt.hidden = true;
        el.radioArt.removeAttribute('src');
      }
      radio.metaLoaded = true;
      updateRadioUi();
    } catch (error) {
      if (sequence !== radioMetaSequence) return;
      if (!radio.metaLoaded) {
        el.radioTrack.textContent = 'включай радио — узнаем, что в эфире';
        el.radioArtist.textContent = `живой поток · ${station.media}`;
        el.radioTrack.title = '';
        el.radioArtist.title = '';
      }
    } finally {
      clearTimeout(abortTimer);
    }
  }

  function startRadioMetaPolling() {
    if (radio.pollTimer) return;
    refreshRadioMeta();
    radio.pollTimer = setInterval(() => {
      if (!document.hidden) refreshRadioMeta();
    }, 15000);
  }

  function stopRadioAudio() {
    clearTimeout(radio.connectTimer);
    radio.connectTimer = null;
    const audio = el.radioAudio;
    if (!audio) return;
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch (error) { /* ignore */ }
  }

  function failRadio() {
    radio.playing = false;
    radio.loading = false;
    radio.error = true;
    stopRadioMetaPolling();
    stopRadioAudio();
    updateRadioUi();
  }

  function pauseRadio(options = {}) {
    radio.playing = false;
    radio.loading = false;
    if (options.cancelled) radio.started = false;
    stopRadioMetaPolling();
    stopRadioAudio();
    updateRadioUi();
  }

  function startRadio() {
    const audio = el.radioAudio;
    if (!audio) return;
    const station = getCurrentRadioStation();
    radio.error = false;
    radio.loading = true;
    radio.started = true;
    updateRadioUi();
    if (!audio.getAttribute('src') || audio.dataset.station !== station.id) {
      audio.dataset.station = station.id;
      audio.src = station.stream;
    }
    audio.volume = radio.volume / 100;

    let playPromise;
    try {
      playPromise = audio.play();
    } catch (error) {
      failRadio();
      return;
    }
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((error) => {
        if (error && error.name === 'AbortError') return;
        if (radio.loading) failRadio();
      });
    }
    clearTimeout(radio.connectTimer);
    radio.connectTimer = setTimeout(() => {
      if (radio.loading) failRadio();
    }, 14000);
  }

  function toggleRadio() {
    if (radio.loading) {
      pauseRadio({ cancelled: true });
      return;
    }
    if (radio.playing) {
      pauseRadio();
      return;
    }
    startRadio();
  }

  function setRadioStation(stationId) {
    if (!RADIO_STATIONS[stationId] || stationId === radio.stationId) return;
    const wasActive = radio.playing || radio.loading;
    stopRadioMetaPolling();
    radio.playing = false;
    radio.loading = false;
    radio.error = false;
    radioMetaSequence += 1;
    stopRadioAudio();
    radio.stationId = stationId;
    try { window.localStorage.setItem(RADIO_STATION_KEY, stationId); } catch (error) { /* ignore */ }
    resetRadioMetaDisplay();
    applyStationUi();
    updateRadioUi();
    if (wasActive) startRadio();
    refreshRadioMeta();
  }

  function initRadio() {
    if (!el.radioChip || !el.radioAudio || !el.radioToggle || !el.radioVolume || !el.radioTrigger) return;
    radio.stationId = getStoredRadioStation();
    setRadioVolume(getStoredRadioVolume(), { silent: true });
    applyStationUi();
    updateRadioUi();

    el.radioToggle.addEventListener('click', toggleRadio);
    el.radioVolume.addEventListener('input', () => setRadioVolume(el.radioVolume.value));
    el.radioAudio.addEventListener('playing', () => {
      clearTimeout(radio.connectTimer);
      radio.connectTimer = null;
      radio.playing = true;
      radio.loading = false;
      radio.error = false;
      updateRadioUi();
      startRadioMetaPolling();
    });
    el.radioAudio.addEventListener('pause', () => {
      if (radio.playing) pauseRadio();
    });
    el.radioAudio.addEventListener('error', () => {
      if (el.radioAudio.getAttribute('src')) failRadio();
    });
    el.radioAudio.addEventListener('ended', () => {
      if (el.radioAudio.getAttribute('src')) failRadio();
    });
    el.radioArt.addEventListener('load', () => { el.radioArt.hidden = false; });
    el.radioArt.addEventListener('error', () => { el.radioArt.hidden = true; });

    el.radioTrigger.addEventListener('click', () => {
      setRadioPanelOpen(!el.radioChip.classList.contains('is-open'));
    });
    if (el.radioPanel) {
      el.radioPanel.addEventListener('click', (event) => {
        const stationTab = event.target.closest('[data-station]');
        if (stationTab) setRadioStation(stationTab.dataset.station);
        setRadioPanelOpen(true);
      });
    }
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !el.radioChip.classList.contains('is-open')) return;
      const focusWasInside = el.radioChip.contains(document.activeElement);
      setRadioPanelOpen(false);
      if (focusWasInside) el.radioTrigger.focus();
    });
    el.radioChip.addEventListener('focusout', (event) => {
      if (el.radioChip.classList.contains('is-open') && !el.radioChip.contains(event.relatedTarget)) {
        setRadioPanelOpen(false);
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (el.radioChip.classList.contains('is-open') && !el.radioChip.contains(event.target)) {
        setRadioPanelOpen(false);
      }
    });

    refreshRadioMeta();
  }

  /* ================= Питание ================= */

  function setPower(on, options = {}) {
    if (state.isOn === on) return;
    state.isOn = on;
    el.tv.classList.toggle('is-off', !on);
    el.standbyBtn.hidden = on;

    if (on) {
      el.screenLive.inert = false;
      el.screenLive.removeAttribute('aria-hidden');
      flashStatic(260);
      playStaticSound(200, 0.028);
      playBlip(620, 55, 0.02);
      if (!options.silent) announce(`Телевизор включён. В эфире ${currentGame().name}.`);
    } else {
      el.screenLive.inert = true;
      el.screenLive.setAttribute('aria-hidden', 'true');
      stopSurfing();
      stopStatic();
      playBlip(240, 65, 0.022);
      if (!options.silent) announce('Телевизор выключен.');
    }

    el.powerBtn.setAttribute('aria-pressed', String(on));
    const powerLabel = on ? 'Выключить телевизор' : 'Включить телевизор';
    el.powerBtn.setAttribute('aria-label', powerLabel);
    el.powerBtn.title = powerLabel;
  }

  /* ================= Навигация по эфиру ================= */

  let announceTimer = null;
  function announce(message) {
    if (announceTimer) clearTimeout(announceTimer);
    el.srStatus.textContent = '';
    announceTimer = setTimeout(() => {
      el.srStatus.textContent = message;
      announceTimer = null;
    }, 40);
  }

  function preloadAround(channel, gameIndex) {
    const length = channel.games.length;
    [-1, 1, 2].forEach((offset) => {
      const game = channel.games[(gameIndex + offset + length) % length];
      const source = `assets/games/${encodeURIComponent(assetKeyFor(game))}-hero.webp`;
      if (preloadedHeroes.has(source)) return;
      preloadedHeroes.add(source);
      const image = new Image();
      image.src = source;
    });
  }

  function tune(channelIndex, gameIndex, options = {}) {
    stopSurfing();
    const channel = CHANNELS[channelIndex];
    if (!channel || !channel.games.length) return;

    if (!state.isOn) setPower(true, { silent: true });

    const length = channel.games.length;
    const normalizedIndex = ((gameIndex % length) + length) % length;
    const channelChanged = channelIndex !== state.channelIndex;
    const gameChanged = channelChanged || normalizedIndex !== state.gameIndex;

    state.channelIndex = channelIndex;
    state.gameIndex = normalizedIndex;
    state.lastByChannel[channel.id] = normalizedIndex;

    applyRootColor(channel);
    if (channelChanged) renderGuide(channel);
    paintGame(channel, normalizedIndex);
    syncUi(channel, normalizedIndex);
    preloadAround(channel, normalizedIndex);

    if (gameChanged || options.force) {
      flashStatic(options.staticMs || 360);
      playStaticSound(240, 0.032);
      playBlip(470 + channelIndex * 68, 44, 0.016);
      announce(`В эфире: ${channel.games[normalizedIndex].name}. Канал ${channel.num}, ${channel.name}.`);
    }

    if (options.scroll) {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }
  }

  function stepGame(delta) {
    tune(state.channelIndex, state.gameIndex + delta);
  }

  function isStackedLayout() {
    return window.matchMedia('(max-width: 980px)').matches;
  }

  function scrollTvIntoView() {
    if (!isStackedLayout()) return;
    const top = el.tv.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  function tuneChannel(channelIndex) {
    const channel = CHANNELS[channelIndex];
    if (!channel) return;
    tune(channelIndex, state.lastByChannel[channel.id] || 0);
  }

  /* ================= Случайный эфир ================= */

  function stopSurfing() {
    if (state.surfing) {
      clearTimeout(state.surfing.timer);
      state.surfing = null;
      // Если серфинг прервали (например, кнопкой питания), возвращаем на экран
      // ту программу, которая на самом деле сейчас выбрана в телегиде.
      const channel = currentChannel();
      applyRootColor(channel);
      paintGame(channel, state.gameIndex);
    }
    el.randomBtn.classList.remove('is-surfing');
    el.randomBtn.removeAttribute('aria-busy');
  }

  function randomBroadcast() {
    if (state.surfing) return;
    if (!state.isOn) setPower(true, { silent: true });
    scrollTvIntoView();

    const all = [];
    CHANNELS.forEach((channel, channelIndex) => {
      channel.games.forEach((game, gameIndex) => all.push({ channelIndex, gameIndex }));
    });
    if (!all.length) return;

    const currentKey = `${state.channelIndex}:${state.gameIndex}`;
    const pool = all.filter((item) => `${item.channelIndex}:${item.gameIndex}` !== currentKey);
    const finalPick = pool[Math.floor(Math.random() * pool.length)] || all[0];

    if (reducedMotion.matches) {
      tune(finalPick.channelIndex, finalPick.gameIndex, { force: true });
      return;
    }

    const totalFlips = 6;
    let flip = 0;
    el.randomBtn.classList.add('is-surfing');
    el.randomBtn.setAttribute('aria-busy', 'true');
    playStaticSound(640, 0.04);

    state.surfing = { timer: null };
    const nextFlip = () => {
      flip += 1;
      if (flip >= totalFlips) {
        state.surfing = null;
        el.randomBtn.classList.remove('is-surfing');
        el.randomBtn.removeAttribute('aria-busy');
        tune(finalPick.channelIndex, finalPick.gameIndex, { force: true, staticMs: 430 });
        return;
      }
      let pick = all[Math.floor(Math.random() * all.length)];
      let tries = 0;
      while (pick.channelIndex === state.channelIndex && pick.gameIndex === state.gameIndex && tries < 6) {
        pick = all[Math.floor(Math.random() * all.length)];
        tries += 1;
      }
      const pickChannel = CHANNELS[pick.channelIndex];
      applyRootColor(pickChannel);
      paintGame(pickChannel, pick.gameIndex);
      flashStatic(150);
      playStaticSound(80, 0.022);
      playBlip(280 + Math.random() * 360, 24, 0.01);
      state.surfing.timer = setTimeout(nextFlip, 92);
    };
    state.surfing.timer = setTimeout(nextFlip, 92);
  }

  /* ================= Подбор по настроению ================= */

  function setQuizColor(channel) {
    el.quizDialog.style.setProperty('--quiz-color', channel.color);
    el.quizDialog.style.setProperty('--quiz-ink', channel.ink);
    el.quizDialog.style.setProperty('--quiz-rgb', hexToRgb(channel.color));
  }

  function clearQuizTimer() {
    if (quizState.timer) {
      clearTimeout(quizState.timer);
      quizState.timer = null;
    }
  }

  function focusQuizTarget(selector) {
    requestAnimationFrame(() => {
      const target = el.quizContent.querySelector(selector);
      if (target) target.focus({ preventScroll: true });
    });
  }

  function renderQuizStep() {
    clearQuizTimer();
    quizState.locked = false;
    const step = quizState.step;
    const question = QUIZ[step];
    if (!question) return;

    setQuizColor(currentChannel());
    const previous = quizState.answers[step];
    const optionsMarkup = question.options.map((option, index) => {
      const optionChannel = CHANNELS[index % CHANNELS.length];
      return [
        `<button type="button" class="quiz-option${previous === index ? ' is-selected' : ''}"`,
        ` data-option-index="${index}"`,
        ` style="--opt-color:${optionChannel.color};--opt-rgb:${hexToRgb(optionChannel.color)}">`,
        `<span class="quiz-option__num">${pad2(index + 1)}</span>`,
        `<span class="quiz-option__text">${escapeHtml(option.text)}</span>`,
        '<span class="quiz-option__arrow" aria-hidden="true">→</span>',
        '</button>'
      ].join('');
    }).join('');

    el.quizContent.innerHTML = [
      '<div class="quiz__step">',
      '<div class="quiz__topline">',
      '<span class="eyebrow">подбор по настроению</span>',
      `<span class="quiz__count">вопрос ${pad2(step + 1)} / ${pad2(QUIZ.length)}</span>`,
      '</div>',
      `<h2 class="quiz__question" id="quizQuestion">${escapeHtml(question.question)}</h2>`,
      `<div class="quiz__options" role="group" aria-labelledby="quizQuestion">${optionsMarkup}</div>`,
      '<div class="quiz__foot">',
      step > 0 ? '<button type="button" class="quiz-back" data-quiz-action="back">← назад</button>' : '<span></span>',
      `<p class="quiz__note">${
        step === 0
          ? `${QUIZ.length} ${plural(QUIZ.length, ['вопрос', 'вопроса', 'вопросов'])} — и узнаем, что включить.`
          : step === QUIZ.length - 1
            ? 'Последний вопрос — и антенна найдёт игру.'
            : 'Отвечай не задумываясь — так точнее.'
      }</p>`,
      '</div>',
      '</div>'
    ].join('');

    focusQuizTarget('.quiz-option');
  }

  function chooseQuizOption(option) {
    if (quizState.locked) return;
    const optionIndex = Number(option.dataset.optionIndex);
    const question = QUIZ[quizState.step];
    if (!Number.isInteger(optionIndex) || !question || !question.options[optionIndex]) return;
    const step = quizState.step;
    if (quizState.answers[step] !== optionIndex) {
      quizState.answers[step] = optionIndex;
      // Если поменяла ответ на предыдущий вопрос, старые ответы дальше по цепочке сбрасываются.
      quizState.answers.length = step + 1;
    }

    if (step < QUIZ.length - 1) {
      quizState.step = step + 1;
      renderQuizStep();
      return;
    }
    startQuizLoading();
  }

  function startQuizLoading() {
    quizState.locked = true;
    clearQuizTimer();
    setQuizColor(currentChannel());
    el.quizContent.innerHTML = [
      '<div class="quiz__loading" role="status" aria-live="polite">',
      '<span class="quiz__loading-mark" aria-hidden="true">✦</span>',
      '<p>Настраиваем антенну…</p>',
      '<small>ищем идеальный сеанс</small>',
      '</div>'
    ].join('');
    quizState.timer = setTimeout(finishQuiz, reducedMotion.matches ? 80 : 720);
  }

  function collectQuizWeights() {
    const weights = {};
    quizState.answers.forEach((optionIndex, questionIndex) => {
      const question = QUIZ[questionIndex];
      const option = question && question.options[optionIndex];
      if (!option || !option.tags) return;
      Object.keys(option.tags).forEach((tag) => {
        weights[tag] = (weights[tag] || 0) + Number(option.tags[tag] || 0);
      });
    });
    return weights;
  }

  function quizAnswerSeed() {
    let hash = 2166136261;
    quizState.answers.forEach((value, index) => {
      hash ^= Math.imul((Number(value) || 0) + 1, 2654435761 + index * 1013904223);
      hash = Math.imul(hash, 16777619);
    });
    return hash >>> 0;
  }

  function pickQuizGame() {
    const weights = collectQuizWeights();
    const candidates = [];
    CHANNELS.forEach((channel, channelIndex) => {
      channel.games.forEach((game, gameIndex) => {
        const tags = Array.isArray(game.tags) ? game.tags : [];
        const raw = (weights[channel.id] || 0) + tags.reduce((sum, tag) => sum + (weights[tag] || 0), 0);
        // Делим на корень из числа тегов: так игры с длинным списком тегов
        // не побеждают только потому, что у них больше совпадений в сумме.
        const score = raw / Math.pow(tags.length + 1, 0.75);
        candidates.push({ channelIndex, gameIndex, tags, score });
      });
    });
    // Некоторые ответы задают настроение жёстко (например, «смех и абсурд»):
    // для них рассматриваем только игры с подходящим тегом.
    const filtered = candidates.filter((candidate) => quizState.answers.every((optionIndex, questionIndex) => {
      const question = QUIZ[questionIndex];
      const option = question && question.options[optionIndex];
      if (!option || !Array.isArray(option.requireAny) || !option.requireAny.length) return true;
      return candidate.tags.some((tag) => option.requireAny.includes(tag));
    }));
    const pool = (filtered.length ? filtered : candidates).slice().sort((a, b) => b.score - a.score);
    const best = pool[0].score;
    const top = pool.filter((candidate) => Math.abs(candidate.score - best) < 1e-9);
    // При равенстве выбор стабильный: одинаковые ответы — одинаковая игра.
    const picked = top[quizAnswerSeed() % top.length];
    return { channelIndex: picked.channelIndex, gameIndex: picked.gameIndex };
  }

  function finishQuiz() {
    quizState.timer = null;
    if (!el.quizDialog.open) return;
    quizState.result = pickQuizGame();
    renderQuizResult();
  }

  function renderQuizResult() {
    if (!quizState.result) return;
    quizState.locked = false;
    const { channelIndex, gameIndex } = quizState.result;
    const channel = CHANNELS[channelIndex];
    const game = channel.games[gameIndex];
    setQuizColor(channel);

    el.quizContent.innerHTML = [
      '<div class="quiz__result">',
      '<div class="quiz__topline">',
      '<span class="eyebrow">телегид рекомендует</span>',
      '<span class="quiz__count">эфир найден</span>',
      '</div>',
      '<div class="quiz-result__body">',
      '<div class="quiz-result__poster">',
      `<img src="assets/games/${escapeHtml(assetKeyFor(game))}-poster.webp" alt="" width="480" height="720"${game.steamId ? ` data-steam-id="${escapeHtml(game.steamId)}"` : ''} data-steam-kind="poster">`,
      '</div>',
      '<div class="quiz-result__copy">',
      `<span class="quiz-result__channel">канал ${escapeHtml(channel.num)} · ${escapeHtml(channel.name)}</span>`,
      `<h2 class="quiz-result__name${game.name.length > 19 ? ' is-long' : ''}">${escapeHtml(game.name)}</h2>`,
      `<p class="quiz-result__desc">${escapeHtml(game.desc)}</p>`,
      '</div>',
      '</div>',
      '<div class="quiz-result__actions">',
      '<button type="button" class="action-btn action-btn--primary" data-quiz-action="tune">',
      '<span>Включить в эфире</span>',
      '<svg class="action-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
      '</button>',
      '<button type="button" class="action-btn action-btn--quiz" data-quiz-action="again">Пройти ещё раз</button>',
      '</div>',
      '</div>'
    ].join('');

    focusQuizTarget('[data-quiz-action="tune"]');
  }

  function openQuiz() {
    if (el.quizDialog.open) return;
    stopSurfing();
    quizState.step = 0;
    quizState.answers = [];
    quizState.result = null;
    quizState.locked = false;
    clearQuizTimer();
    renderQuizStep();
    el.root.classList.add('modal-open');
    el.quizDialog.showModal();
    focusQuizTarget('.quiz-option');
  }

  function tuneFromQuiz() {
    if (!quizState.result) return;
    const { channelIndex, gameIndex } = quizState.result;
    el.quizDialog.close();
    tune(channelIndex, gameIndex, { force: true, scroll: true });
  }

  function handleQuizAction(action) {
    if (action === 'tune') {
      tuneFromQuiz();
    } else if (action === 'again') {
      clearQuizTimer();
      quizState.step = 0;
      quizState.answers = [];
      quizState.result = null;
      quizState.locked = false;
      renderQuizStep();
    } else if (action === 'back') {
      if (quizState.locked) return;
      clearQuizTimer();
      quizState.step = Math.max(0, quizState.step - 1);
      quizState.result = null;
      renderQuizStep();
    }
  }

  /* ================= Гирлянда под шапкой ================= */

  const GARLAND_KEY = 'lil-nasty-garland';

  function initGarland() {
    if (!el.garland || !el.garlandToggle) return;
    const lights = [];
    CHANNELS.forEach((channel) => {
      channel.games.forEach((game) => {
        lights.push({ name: game.name, color: channel.color });
      });
    });
    const total = lights.length;
    if (!total) return;

    const swags = 4;
    const curve = (x) => 22 + 46 * (0.5 - 0.5 * Math.cos(x * Math.PI * 2 * swags));
    let path = '';
    const samples = 120;
    for (let step = 0; step <= samples; step += 1) {
      const x = step / samples;
      path += `${step === 0 ? 'M' : 'L'}${(x * 1000).toFixed(1)} ${curve(x).toFixed(2)}`;
    }
    let markup = `<svg class="garland__wire" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"></path></svg>`;
    lights.forEach((light, index) => {
      const x = total > 1 ? 1.8 + (index / (total - 1)) * 96.4 : 50;
      const y = curve(x / 100);
      const delay = -((index / total) * 14).toFixed(2);
      markup += `<i class="garland__bulb" style="--x:${x.toFixed(3)}%;--y:${y.toFixed(2)}%;--bulb:${light.color};--bulb-rgb:${hexToRgb(light.color)};--delay:${delay}s"></i>`;
    });
    el.garland.innerHTML = markup;

    let lit = true;
    try {
      if (window.localStorage.getItem(GARLAND_KEY) === 'off') lit = false;
    } catch (error) { /* ignore */ }

    const sync = () => {
      el.garland.classList.toggle('is-off', !lit);
      el.garlandToggle.setAttribute('aria-pressed', String(lit));
      const label = lit ? 'Выключить гирлянду' : 'Включить гирлянду';
      el.garlandToggle.setAttribute('aria-label', label);
      el.garlandToggle.title = label;
      if (el.garlandToggleText) el.garlandToggleText.textContent = lit ? 'гирлянда вкл' : 'гирлянда выкл';
    };

    el.garlandToggle.addEventListener('click', () => {
      lit = !lit;
      try { window.localStorage.setItem(GARLAND_KEY, lit ? 'on' : 'off'); } catch (error) { /* ignore */ }
      sync();
      if (lit) playBlip(760, 55, 0.016);
    });

    sync();
  }

  /* ================= События ================= */

  el.channelDeck.addEventListener('click', (event) => {
    const tab = event.target.closest('.channel-tab');
    if (!tab) return;
    tuneChannel(Number(tab.dataset.channelIndex));
  });

  el.guideList.addEventListener('click', (event) => {
    const item = event.target.closest('.guide__item');
    if (!item) return;
    tune(state.channelIndex, Number(item.dataset.guideIndex));
    scrollTvIntoView();
  });

  // Если для новой игры ещё нет локальной картинки — тихо берём её со Steam.
  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!image || image.tagName !== 'IMG') return;
    const steamId = image.dataset.steamId;
    const kind = image.dataset.steamKind;
    if (!steamId || !kind || image.dataset.fallbackApplied === '1') return;
    image.dataset.fallbackApplied = '1';
    image.src = kind === 'poster' ? steamPosterUrl(steamId) : steamHeroUrl(steamId);
  }, true);

  el.prevBtn.addEventListener('click', () => stepGame(-1));
  el.nextBtn.addEventListener('click', () => stepGame(1));
  el.powerBtn.addEventListener('click', () => setPower(!state.isOn));
  el.standbyBtn.addEventListener('click', () => setPower(true));
  el.randomBtn.addEventListener('click', randomBroadcast);
  el.quizBtn.addEventListener('click', openQuiz);
  el.quizClose.addEventListener('click', () => el.quizDialog.close());

  el.quizContent.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-quiz-action]');
    if (actionButton) {
      handleQuizAction(actionButton.dataset.quizAction);
      return;
    }
    const option = event.target.closest('.quiz-option');
    if (option) chooseQuizOption(option);
  });

  el.quizDialog.addEventListener('click', (event) => {
    if (event.target === el.quizDialog) el.quizDialog.close();
  });

  el.quizDialog.addEventListener('close', () => {
    clearQuizTimer();
    quizState.locked = false;
    el.root.classList.remove('modal-open');
    el.quizBtn.focus({ preventScroll: true });
  });

  el.soundToggle.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    updateSoundUi();
    if (state.soundOn) {
      getAudio();
      playBlip(660, 80, 0.028);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (el.quizDialog.open) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target && typeof target.closest === 'function' && target.closest('input, textarea, select, [contenteditable="true"]')) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (!event.repeat) stepGame(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (!event.repeat) stepGame(-1);
    } else {
      const digitMatch = /^(?:Digit|Numpad)([1-9])$/.exec(event.code || '');
      if (digitMatch) {
        const index = Number(digitMatch[1]) - 1;
        if (CHANNELS[index]) {
          event.preventDefault();
          tuneChannel(index);
        }
      }
    }
  });

  /* ================= Часы, счётчики, старт ================= */

  function updateClock() {
    const now = new Date();
    el.osdClock.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  }

  function init() {
    const totalGames = CHANNELS.reduce((sum, channel) => sum + channel.games.length, 0);
    $$('[data-count-games]').forEach((node) => { node.textContent = String(totalGames); });
    $$('[data-count-channels]').forEach((node) => { node.textContent = String(CHANNELS.length); });
    if (el.footerYear) el.footerYear.textContent = String(new Date().getFullYear());

    buildChannelTabs();

    CHANNELS.forEach((channel) => { state.lastByChannel[channel.id] = 0; });
    const firstChannel = CHANNELS[0];
    applyRootColor(firstChannel);
    renderGuide(firstChannel);
    paintGame(firstChannel, 0);
    syncUi(firstChannel, 0);
    preloadAround(firstChannel, 0);
    updateSoundUi();
    initRadio();
    initGarland();
    updateClock();
    setInterval(updateClock, 15000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
