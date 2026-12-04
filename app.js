/*
 * HouseHaunt — UI layer.
 *
 * All date/mood math lives in engine.js (pure, tested). This file owns:
 *   - the creature catalog (species, rooms, hues)
 *   - persistence (localStorage)
 *   - rendering (house cross-section + cards)
 *   - interactions (feed, add, edit, remove)
 */
(function () {
  'use strict';

  var E = window.HouseHauntEngine;
  var STORAGE_KEY = 'househaunt.systems.v1';

  var ROOMS = [
    { key: 'roofline', label: 'The Roofline' },
    { key: 'attic', label: 'The Attic' },
    { key: 'hallway', label: 'The Hallway' },
    { key: 'living', label: 'The Living Room' },
    { key: 'laundry', label: 'The Laundry' },
    { key: 'basement', label: 'The Basement' },
    { key: 'exterior', label: 'The Grounds' }
  ];
  var MAIN_FLOOR_ROOMS = ['hallway', 'living', 'laundry', 'exterior'];

  function roomLabel(key) {
    for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].key === key) return ROOMS[i].label;
    return 'Somewhere in the house';
  }

  // Species accessories are drawn by the SVG builder: 'horns', 'topknot',
  // 'tongue', or 'plain' (the classic sheet-ghost).
  var SPECIES = {
    fiend:   { accessory: 'horns' },
    wraith:  { accessory: 'plain' },
    serpent: { accessory: 'tongue' },
    banshee: { accessory: 'plain' },
    gargoyle:{ accessory: 'horns' },
    phantom: { accessory: 'plain' },
    sprite:  { accessory: 'topknot' },
    djinn:   { accessory: 'topknot' }
  };

  var FLAVOR = {
    calm: 'Fast asleep. This corner of the house is at peace.',
    restless: 'Stirring in its sleep. It will want feeding before long.',
    haunting: 'Scratching at the walls. Feed it within the week.',
    furious: 'Fully haunting the house. Feed it now, if you value your sleep.'
  };

  var BANNER = {
    calm:     { headline: 'The house sleeps soundly.', detail: 'Every creature is fed and calm. Enjoy the quiet.' },
    restless: { headline: 'Something stirs in the walls…', detail: 'Nothing is wrong yet. A few creatures are getting hungry.' },
    haunting: { headline: 'The haunting has begun.', detail: 'Creatures are due within days. Feed them before they escalate.' },
    furious:  { headline: 'The house is furious.', detail: 'Something is overdue. This is how small upkeep becomes a big repair bill.' }
  };

  function daysAgoISO(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return E.toISODate(d);
  }

  // The demo house is seeded relative to *today*, so whenever someone first
  // opens HouseHaunt they see one creature in each mood.
  function seedSystems() {
    return [
      { id: 'furnace',  name: 'Furnace & HVAC',        creature: 'Furnace Fiend',  species: 'fiend',    room: 'basement', task: 'Change the furnace filter',              intervalDays: 90,  lastDone: daysAgoISO(104), hue: 16 },
      { id: 'boiler',   name: 'Water Heater',          creature: 'Boiler Wraith',  species: 'wraith',   room: 'basement', task: 'Flush the tank, check the anode rod',    intervalDays: 365, lastDone: daysAgoISO(150), hue: 205 },
      { id: 'drains',   name: 'Plumbing & Drains',     creature: 'Cellar Serpent', species: 'serpent',  room: 'basement', task: 'Run the drains, check under sinks for leaks', intervalDays: 180, lastDone: daysAgoISO(60), hue: 145 },
      { id: 'detectors',name: 'Smoke & CO Detectors',  creature: 'Hallway Banshees', species: 'banshee', room: 'hallway', task: 'Test every alarm, swap the batteries',   intervalDays: 180, lastDone: daysAgoISO(176), hue: 265 },
      { id: 'gutters',  name: 'Gutters',               creature: 'Roof Gargoyle',  species: 'gargoyle', room: 'roofline', task: 'Clear gutters and downspouts',          intervalDays: 180, lastDone: daysAgoISO(158), hue: 285 },
      { id: 'roof',     name: 'Roof & Attic',          creature: 'Attic Phantom',  species: 'phantom',  room: 'attic',    task: 'Inspect shingles, flashing, and the attic for leaks', intervalDays: 365, lastDone: daysAgoISO(320), hue: 250 },
      { id: 'chimney',  name: 'Chimney',               creature: 'Soot Sprite',    species: 'sprite',   room: 'living',   task: 'Sweep the chimney, inspect the flue',   intervalDays: 365, lastDone: daysAgoISO(200), hue: 42 },
      { id: 'dryer',    name: 'Washer & Dryer',        creature: 'Dryer Djinn',    species: 'djinn',    room: 'laundry',  task: 'Clean the dryer vent line, check washer hoses', intervalDays: 180, lastDone: daysAgoISO(95), hue: 320 }
    ];
  }

  // ---------- persistence ----------
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (err) {
      return null;
    }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.systems)); } catch (err) { /* private mode: run unpersisted */ }
  }

  var state = { systems: load() || seedSystems() };
  save();

  // ---------- creature SVG ----------
  // One ghost body; the face is the mood. Species add a small accessory.
  function creatureSVG(system, moodKey, size) {
    var hue = system.hue != null ? system.hue : 260;
    var body = 'hsl(' + hue + ', 42%, 62%)';
    var bodyDark = 'hsl(' + hue + ', 42%, 46%)';
    var accessory = (SPECIES[system.species] || {}).accessory || 'plain';
    var mouth, eyes, extra = '';

    if (accessory === 'horns') {
      extra = '<path d="M26 22 L20 8 L34 14 Z" fill="' + bodyDark + '"/><path d="M74 22 L80 8 L66 14 Z" fill="' + bodyDark + '"/>';
    } else if (accessory === 'topknot') {
      extra = '<path d="M50 10 C 44 2, 56 2, 52 10" fill="none" stroke="' + bodyDark + '" stroke-width="3" stroke-linecap="round"/>';
    } else if (accessory === 'tongue') {
      extra = '<path d="M50 66 L50 76 M50 76 L45 82 M50 76 L55 82" stroke="#b33951" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }

    if (moodKey === 'calm') {
      eyes = '<path d="M32 42 Q38 36 44 42" stroke="#221a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M56 42 Q62 36 68 42" stroke="#221a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M40 58 Q50 66 60 58" stroke="#221a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    } else if (moodKey === 'restless') {
      eyes = '<circle cx="38" cy="42" r="4.4" fill="#221a2e"/><circle cx="62" cy="42" r="4.4" fill="#221a2e"/>';
      mouth = '<path d="M40 61 Q50 57 60 61" stroke="#221a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    } else if (moodKey === 'haunting') {
      eyes = '<circle cx="38" cy="41" r="5" fill="#221a2e"/><circle cx="62" cy="41" r="5" fill="#221a2e"/>';
      mouth = '<ellipse cx="50" cy="61" rx="6.5" ry="8.5" fill="#221a2e"/>';
    } else { // furious
      eyes = '<path d="M29 34 L45 40 M71 34 L55 40" stroke="#221a2e" stroke-width="3.6" stroke-linecap="round"/><circle cx="38" cy="44" r="4.2" fill="#221a2e"/><circle cx="62" cy="44" r="4.2" fill="#221a2e"/>';
      mouth = '<path d="M36 64 L43 57 L50 64 L57 57 L64 64" stroke="#221a2e" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    return '<svg class="creature" viewBox="0 0 100 100" width="' + size + '" height="' + size + '" role="img" aria-label="' + escapeHTML(system.creature) + ' (' + moodKey + ')">' +
      extra +
      '<path d="M50 12 C 30 12, 22 30, 22 52 L22 84 L33 76 L41 85 L50 77 L59 85 L67 76 L78 84 L78 52 C 78 30, 70 12, 50 12 Z" fill="' + body + '"/>' +
      eyes + mouth + '</svg>';
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- wording ----------
  function dueText(days) {
    if (days < 0) return '<span class="overdue">Overdue by ' + Math.abs(days) + (Math.abs(days) === 1 ? ' day' : ' days') + '</span>';
    if (days === 0) return '<span class="overdue">Due today</span>';
    if (days === 1) return '<span class="soon">Due tomorrow</span>';
    if (days <= 7) return '<span class="soon">Due in ' + days + ' days</span>';
    return 'Due in ' + days + ' days';
  }
  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // ---------- rendering ----------
  var now = new Date();

  function renderBanner() {
    var sum = E.summarizeHouse(state.systems, now);
    var banner = document.getElementById('house-banner');
    banner.className = 'house-banner mood-' + sum.worst.key;
    document.getElementById('banner-headline').textContent = BANNER[sum.worst.key].headline;
    var detail = BANNER[sum.worst.key].detail;
    if (sum.demanding > 0) {
      detail += ' ' + sum.demanding + (sum.demanding === 1 ? ' creature demands' : ' creatures demand') + ' attention.';
    }
    document.getElementById('banner-detail').textContent = sum.total === 0
      ? 'An empty house. No creatures, no hauntings.'
      : detail;
    var counts = document.getElementById('banner-counts');
    counts.innerHTML = ['furious', 'haunting', 'restless', 'calm'].map(function (k) {
      return '<span class="count-chip"><span class="count-dot dot-' + k + '"></span>' +
        sum.counts[k] + ' ' + E.MOODS[k].label + '</span>';
    }).join('');
  }

  function houseCreatureButton(system) {
    var mood = E.moodOf(system, now);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'house-creature mood-anim-' + mood.key;
    btn.innerHTML = '<span class="creature-wrap">' + creatureSVG(system, mood.key, 52) + '</span>' +
      '<span class="hc-name">' + escapeHTML(system.creature) + '</span>' +
      '<span class="hc-mood hc-mood-' + mood.key + '">' + mood.label + '</span>';
    btn.addEventListener('click', function () { focusCard(system.id); });
    return btn;
  }

  function renderHouse() {
    var byRoom = {};
    state.systems.forEach(function (s) { (byRoom[s.room] = byRoom[s.room] || []).push(s); });
    document.querySelectorAll('.room-slots[data-room]').forEach(function (slot) {
      slot.innerHTML = '';
      (byRoom[slot.getAttribute('data-room')] || [])
        .slice().sort(E.byUrgency(now))
        .forEach(function (s) { slot.appendChild(houseCreatureButton(s)); });
    });
    var main = document.querySelector('.room-slots[data-room-group="main"]');
    main.innerHTML = '';
    MAIN_FLOOR_ROOMS.forEach(function (roomKey) {
      (byRoom[roomKey] || []).slice().sort(E.byUrgency(now)).forEach(function (s) {
        main.appendChild(houseCreatureButton(s));
      });
    });
  }

  function focusCard(id) {
    var card = document.getElementById('card-' + id);
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('flash');
    setTimeout(function () { card.classList.remove('flash'); }, 1400);
  }

  function renderCards() {
    var wrap = document.getElementById('cards');
    wrap.innerHTML = '';
    document.getElementById('empty-state').hidden = state.systems.length > 0;
    state.systems.slice().sort(E.byUrgency(now)).forEach(function (system) {
      wrap.appendChild(cardFor(system));
    });
  }

  function cardFor(system) {
    var mood = E.moodOf(system, now);
    var days = E.daysUntilDue(system, now);
    var card = document.createElement('article');
    card.className = 'card mood-' + mood.key;
    card.id = 'card-' + system.id;
    card.innerHTML =
      '<div class="card-top">' +
        '<span class="creature-wrap mood-anim-' + mood.key + '">' + creatureSVG(system, mood.key, 72) + '</span>' +
        '<div><h3 class="card-creature-name">' + escapeHTML(system.creature) + '</h3>' +
        '<p class="card-system">' + escapeHTML(system.name) + ' · ' + roomLabel(system.room) + '</p></div>' +
        '<span class="mood-badge badge-' + mood.key + '">' + mood.label + '</span>' +
      '</div>' +
      '<p class="card-task">Its feeding: <strong>' + escapeHTML(system.task) + '</strong></p>' +
      '<p class="due-line">' + dueText(days) + ' · ' + fmtDate(E.nextDueDate(system)) + '</p>' +
      (system.snoozedUntil ? '<p class="snooze-notice">Appeased until ' + fmtDate(system.snoozedUntil) + '</p>' : '') +
      '<p class="flavor">' + FLAVOR[mood.key] + '</p>' +
      '<p class="card-meta">Fed every ' + system.intervalDays + ' days · last fed ' + fmtDate(system.lastDone) + '</p>' +
      '<div class="card-actions">' +
        '<button type="button" class="btn btn-feed" data-act="feed">Feed it — task done</button>' +
        '<button type="button" class="btn btn-small btn-appease" data-act="appease">Appease (snooze 7 days)</button>' +
        '<button type="button" class="btn btn-small" data-act="edit">Edit</button>' +
        '<button type="button" class="btn btn-small btn-ghost" data-act="remove">Banish</button>' +
      '</div>';

    card.querySelector('[data-act="feed"]').addEventListener('click', function () {
      state.systems = state.systems.map(function (s) {
        return s.id === system.id ? E.feed(s, new Date()) : s;
      });
      save(); now = new Date(); renderAll();
      var updated = document.getElementById('card-' + system.id);
      if (updated) updated.classList.add('fed');
    });
    card.querySelector('[data-act="appease"]').addEventListener('click', function () {
      state.systems = state.systems.map(function (s) {
        return s.id === system.id ? E.snooze(s, new Date()) : s;
      });
      save(); now = new Date(); renderAll();
    });
    card.querySelector('[data-act="remove"]').addEventListener('click', function () {
      state.systems = state.systems.filter(function (s) { return s.id !== system.id; });
      save(); renderAll();
    });
    card.querySelector('[data-act="edit"]').addEventListener('click', function () {
      toggleEditForm(card, system);
    });
    return card;
  }

  function toggleEditForm(card, system) {
    var existing = card.querySelector('.edit-form');
    if (existing) { existing.remove(); return; }
    var form = document.createElement('form');
    form.className = 'edit-form';
    form.innerHTML =
      '<label>Home system <input name="name" required maxlength="60" value="' + escapeHTML(system.name) + '"></label>' +
      '<label>Creature name <input name="creature" required maxlength="60" value="' + escapeHTML(system.creature) + '"></label>' +
      '<label>Room <select name="room">' + ROOMS.map(function (r) {
        return '<option value="' + r.key + '"' + (r.key === system.room ? ' selected' : '') + '>' + r.label + '</option>';
      }).join('') + '</select></label>' +
      '<label>Feeding (task) <input name="task" required maxlength="120" value="' + escapeHTML(system.task) + '"></label>' +
      '<label>Feed every (days) <input name="intervalDays" type="number" min="1" max="3650" required value="' + system.intervalDays + '"></label>' +
      '<label>Last fed <input name="lastDone" type="date" required value="' + system.lastDone + '"></label>' +
      '<div class="card-actions"><button type="submit" class="btn btn-primary btn-small">Save changes</button></div>';
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(form);
      var updated = Object.assign({}, system, {
        name: String(fd.get('name')).trim(),
        creature: String(fd.get('creature')).trim(),
        room: String(fd.get('room')),
        task: String(fd.get('task')).trim(),
        intervalDays: Math.max(1, parseInt(fd.get('intervalDays'), 10) || system.intervalDays),
        lastDone: String(fd.get('lastDone'))
      });
      try { E.validateSystem(updated); } catch (err) { return; }
      state.systems = state.systems.map(function (s) { return s.id === system.id ? updated : s; });
      save(); renderAll();
    });
    card.appendChild(form);
  }

  function renderAll() {
    renderBanner();
    renderHouse();
    renderCards();
  }

  // ---------- add form ----------
  var roomSelect = document.getElementById('room-select');
  roomSelect.innerHTML = ROOMS.map(function (r) {
    return '<option value="' + r.key + '">' + r.label + '</option>';
  }).join('');
  document.querySelector('#add-form input[name="lastDone"]').value = E.toISODate(new Date());

  document.getElementById('add-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var fd = new FormData(ev.target);
    var hues = [16, 42, 145, 205, 250, 265, 285, 320];
    var system = {
      id: 'sys-' + Date.now().toString(36),
      name: String(fd.get('name')).trim(),
      creature: String(fd.get('creature')).trim(),
      species: 'phantom',
      room: String(fd.get('room')),
      task: String(fd.get('task')).trim(),
      intervalDays: Math.max(1, parseInt(fd.get('intervalDays'), 10) || 90),
      lastDone: String(fd.get('lastDone')),
      hue: hues[state.systems.length % hues.length]
    };
    try { E.validateSystem(system); } catch (err) { return; }
    state.systems.push(system);
    save(); now = new Date(); renderAll();
    ev.target.reset();
    document.querySelector('#add-form input[name="lastDone"]').value = E.toISODate(new Date());
    focusCard(system.id);
  });

  document.getElementById('reset-demo').addEventListener('click', function () {
    state.systems = seedSystems();
    save(); now = new Date(); renderAll();
  });
  document.getElementById('wipe').addEventListener('click', function () {
    state.systems = [];
    save(); renderAll();
  });

  renderAll();
})();
