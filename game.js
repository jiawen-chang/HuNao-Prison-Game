const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = "high";
const overlay = document.getElementById("overlay");
const startButton = document.getElementById("startButton");
const p1NameInput = document.getElementById("p1Name");
const p2NameInput = document.getElementById("p2Name");
const roomCodeInput = document.getElementById("roomCode");
const musicToggleInput = document.getElementById("musicToggle");

const W = canvas.width;
const H = canvas.height;
const keys = new Set();

let last = 0;
let gameStarted = false;
let gameOver = false;
let photoMode = null;
let taskMode = null;
let message = "点击开始值班。";
let messageTitle = "值班提示";
let messageKind = "notice";
let messageTimer = 0;
let eventTimer = 16;
let activeEvent = null;
let chapterIndex = 0;
let musicEnabled = false;
let musicStarted = false;
let musicAudio = null;
let musicCtx = null;
let musicTimer = null;

const palette = {
  ink: "#203040",
  muted: "#617489",
  sky: "#dff4ff",
  cream: "#fff7e2",
  tileA: "#fff4c8",
  tileB: "#dff5ff",
  wall: "#fffdf7",
  wallSide: "#cae9f6",
  blue: "#4b7bec",
  yellow: "#f7b731",
  pink: "#ff7aa8",
  green: "#26de81",
  red: "#eb3b5a",
};

const chapters = [
  { title: "第一章：新人值班", brief: "全市最讲秩序的 A07 收押中心，今天交给两只实习小警犬。", target: 8, time: 210 },
  { title: "第二章：城市活动日", brief: "演出、优惠券大战和假面节同时散场，门口排队开始离谱。", target: 10, time: 195 },
  { title: "第三章：智能系统上线", brief: "分类系统开始自信推荐，但它自信得有点过头。", target: 12, time: 185 },
];

const stations = {
  gate: { label: "门口接收", step: "接", x: 142, y: 360, r: 82, color: "#4b7bec" },
  search: { label: "安检门", step: "检", x: 404, y: 416, r: 86, color: "#a55eea" },
  property: { label: "财物袋", step: "袋", x: 546, y: 474, r: 70, color: "#fd9644" },
  photo: { label: "聚光拍照", step: "照", x: 584, y: 280, r: 90, color: "#f7b731" },
  id: { label: "编号贴纸", step: "号", x: 760, y: 300, r: 78, color: "#26de81" },
  medical: { label: "医疗救助", step: "医", x: 770, y: 498, r: 82, color: "#45aaf2" },
  classify: { label: "分类盖章", step: "分", x: 938, y: 406, r: 90, color: "#2bcbba" },
};

const zones = {
  A: { name: "A 低风险区", color: "#20bf6b", x: 1114, y: 210, r: 76 },
  B: { name: "B 观察区", color: "#f7b731", x: 1114, y: 360, r: 76 },
  C: { name: "C 特管区", color: "#eb3b5a", x: 1114, y: 510, r: 76 },
};

const solids = [
  { x: 205, y: 306, w: 170, h: 100 },
  { x: 338, y: 332, w: 176, h: 112 },
  { x: 496, y: 410, w: 150, h: 92 },
  { x: 500, y: 234, w: 190, h: 128 },
  { x: 690, y: 268, w: 170, h: 104 },
  { x: 684, y: 452, w: 176, h: 118 },
  { x: 872, y: 360, w: 178, h: 112 },
  { x: 1032, y: 134, w: 172, h: 454 },
];

const bodyParts = ["头部", "上衣", "左袖", "右袖", "裤袋", "鞋底"];
const contrabandList = ["折叠小刀", "螺丝刀", "假证", "空白贴纸卡", "迷你扩音器"];

const animalTypes = [
  { text: "皮衣白犬嫌疑人", animal: "dog", breed: "white", outfit: "leather", zone: "B", item: "铆钉项圈", quirk: "总想摆出无辜侧脸" },
  { text: "毛衣白犬嫌疑人", animal: "dog", breed: "white", outfit: "sweater", zone: "A", item: "毛线团", quirk: "紧张就抖毛衣袖口" },
  { text: "披风白犬嫌疑人", animal: "dog", breed: "white", outfit: "royal", zone: "C", item: "小披风扣", quirk: "以为自己要走红毯" },
  { text: "装甲白犬嫌疑人", animal: "dog", breed: "white", outfit: "armor", zone: "C", item: "塑料护甲片", quirk: "走路咔哒咔哒响" },
  { text: "海盗黄犬嫌疑人", animal: "dog", breed: "yellow", outfit: "pirate", zone: "B", item: "玩具船票", quirk: "拍照时歪帽子" },
  { text: "碎花黄犬嫌疑人", animal: "dog", breed: "yellow", outfit: "floral", zone: "A", item: "花布口袋", quirk: "假装来参加春游" },
  { text: "巫师黄犬嫌疑人", animal: "dog", breed: "yellow", outfit: "wizard", zone: "B", item: "星星贴纸", quirk: "会把编号当咒语念" },
  { text: "卫衣黄犬嫌疑人", animal: "dog", breed: "yellow", outfit: "hoodie", zone: "A", item: "抽绳帽兜", quirk: "一害羞就钻帽子" },
];

const names = ["白一格", "赵太稳", "钱不慢", "孙摆拍", "李盖歪", "周小卷", "吴躲闪", "郑慢半拍", "王很配合", "冯看镜头", "陈别跑", "褚号码", "何来不及", "陆贴反"];

const players = [
  {
    name: "蓝帽",
    x: 292,
    y: 394,
    r: 18,
    speed: 245,
    color: "#2d98da",
    vest: "#fed330",
    spriteSrc: "./assets/player_dog_blue.png",
    spriteCrop: { x: 0.00, y: 0.00, w: 1.00, h: 1.00 },
    spriteYOffset: 12,
    sprite: null,
    moving: false,
    face: 1,
    slapFlash: 0,
    held: null,
    credits: 0,
    promotion: 0,
    busy: 0,
    busyLabel: "",
    onDone: null,
    controls: { up: "keyw", down: "keys", left: "keya", right: "keyd", action: "keye", slap: "keyf" },
  },
  {
    name: "红章",
    x: 338,
    y: 444,
    r: 18,
    speed: 245,
    color: "#fc5c65",
    vest: "#4b7bec",
    spriteSrc: "./assets/player_dog_cowboy.png",
    spriteCrop: { x: 0.00, y: 0.00, w: 0.62, h: 1.00 },
    sprite: null,
    moving: false,
    face: 1,
    slapFlash: 0,
    held: null,
    credits: 0,
    promotion: 0,
    busy: 0,
    busyLabel: "",
    onDone: null,
    controls: { up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright", action: "enter", slap: "shiftleft" },
  },
];

const state = {
  time: 210,
  dayScore: 0,
  reputation: 0,
  comedy: 0,
  compliance: 100,
  delivered: 0,
  dogCoins: 0,
  mistakes: 0,
  room: "A07",
  queue: [],
  fugitives: [],
  finishedPhotos: [],
  effects: [],
  log: [],
};

function randItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function chapter() {
  return chapters[chapterIndex];
}

function loadCharacterSprites() {
  players.forEach((p) => {
    const img = new Image();
    img.onload = () => {
      p.sprite = prepareCharacterSprite(img, p.spriteCrop);
    };
    img.onerror = () => {
      p.sprite = null;
    };
    img.src = p.spriteSrc;
  });
}

function prepareCharacterSprite(img, crop) {
  const source = cropImage(img, crop);
  const cleaned = removeDarkBackground(source);
  return trimTransparentSprite(cleaned);
}

function cropImage(img, crop) {
  if (!crop) return img;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const sx = Math.max(0, Math.floor(w * crop.x));
  const sy = Math.max(0, Math.floor(h * crop.y));
  const sw = Math.min(w - sx, Math.floor(w * crop.w));
  const sh = Math.min(h - sy, Math.floor(h * crop.h));
  const out = document.createElement("canvas");
  out.width = sw;
  out.height = sh;
  out.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  return out;
}

function removeDarkBackground(img) {
  const sourceWidth = img.naturalWidth || img.width;
  const sourceHeight = img.naturalHeight || img.height;
  const offscreen = document.createElement("canvas");
  offscreen.width = sourceWidth;
  offscreen.height = sourceHeight;
  const off = offscreen.getContext("2d");
  off.drawImage(img, 0, 0);
  try {
    const data = off.getImageData(0, 0, offscreen.width, offscreen.height);
    const w = offscreen.width;
    const h = offscreen.height;
    const bg = averageEdgeColor(data.data, w, h);
    clearCornerUi(data.data, w, h);
    const seen = new Uint8Array(w * h);
    const stack = [];
    for (let x = 0; x < w; x += 8) {
      stack.push(x, (h - 1) * w + x);
    }
    for (let y = 0; y < h; y += 8) {
      stack.push(y * w, y * w + w - 1);
    }
    while (stack.length) {
      const idx = stack.pop();
      if (seen[idx]) continue;
      seen[idx] = 1;
      const p = idx * 4;
      const r = data.data[p];
      const g = data.data[p + 1];
      const b = data.data[p + 2];
      const a = data.data[p + 3];
      if (a === 0 || !isBackgroundPixel(r, g, b, bg)) continue;
      data.data[p + 3] = 0;
      const x = idx % w;
      const y = Math.floor(idx / w);
      if (x > 0) stack.push(idx - 1);
      if (x < w - 1) stack.push(idx + 1);
      if (y > 0) stack.push(idx - w);
      if (y < h - 1) stack.push(idx + w);
    }
    off.putImageData(data, 0, 0);
    return offscreen;
  } catch {
    return img;
  }
}

function averageEdgeColor(data, w, h) {
  const samples = [];
  const add = (x, y) => {
    const p = (y * w + x) * 4;
    samples.push({ r: data[p], g: data[p + 1], b: data[p + 2] });
  };
  for (let x = 0; x < w; x += Math.max(1, Math.floor(w / 24))) {
    add(x, 0);
    add(x, h - 1);
  }
  for (let y = 0; y < h; y += Math.max(1, Math.floor(h / 24))) {
    add(0, y);
    add(w - 1, y);
  }
  return samples.reduce(
    (acc, c) => ({ r: acc.r + c.r / samples.length, g: acc.g + c.g / samples.length, b: acc.b + c.b / samples.length }),
    { r: 0, g: 0, b: 0 }
  );
}

function colorDistance(a, b) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

function isBackgroundPixel(r, g, b, bg) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const saturation = max - min;
  return colorDistance({ r, g, b }, bg) < 52 || (max < 18 && saturation < 12);
}

function clearCornerUi(data, w, h) {
  const xLimit = Math.floor(w * 0.23);
  const yLimit = Math.floor(h * 0.14);
  for (let y = 0; y < yLimit; y += 1) {
    for (let x = 0; x < xLimit; x += 1) {
      data[(y * w + x) * 4 + 3] = 0;
    }
  }
}

function trimTransparentSprite(source) {
  const w = source.width || source.naturalWidth;
  const h = source.height || source.naturalHeight;
  const work = document.createElement("canvas");
  work.width = w;
  work.height = h;
  const workCtx = work.getContext("2d");
  workCtx.drawImage(source, 0, 0);
  const image = workCtx.getImageData(0, 0, w, h);
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (image.data[(y * w + x) * 4 + 3] > 20) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (minX >= maxX || minY >= maxY) return source;
  const pad = 12;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const out = document.createElement("canvas");
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext("2d").drawImage(work, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

function createDetainee() {
  const type = randItem(animalTypes);
  const hasContraband = Math.random() < 0.58 + chapterIndex * 0.08;
  const injured = Math.random() < 0.18 + chapterIndex * 0.04;
  return {
    id: String(Math.floor(1000 + Math.random() * 8999)),
    name: randItem(names),
    type: type.text,
    animal: type.animal,
    breed: type.breed || "white",
    outfit: type.outfit || "sweater",
    zone: type.zone,
    item: type.item,
    quirk: type.quirk,
    color: animalColor(type.animal),
    hiddenPart: Math.floor(Math.random() * bodyParts.length),
    contraband: hasContraband ? randItem(contrabandList) : "",
    contrabandFound: false,
    searched: false,
    inventoried: false,
    photographed: false,
    fingerprinted: false,
    treated: !injured,
    injured,
    stampedZone: "",
    struggle: Math.random() * 0.35,
    followX: 0,
    followY: 0,
    escapeX: 0,
    escapeY: 0,
    escapeTimer: 0,
  };
}

function animalColor(animal) {
  return {
    dog: "#f7e7b0",
    octopus: "#63c7ff",
    tiger: "#ffb347",
    bull: "#b88458",
    rabbit: "#f6f3ff",
    fox: "#ff9a4d",
    penguin: "#344766",
    bear: "#c99362",
    raccoon: "#8e9baa",
  }[animal] || "#f6f3ff";
}

function resetGame() {
  gameOver = false;
  photoMode = null;
  taskMode = null;
  activeEvent = null;
  eventTimer = 16;
  Object.assign(state, {
    time: chapter().time,
    dayScore: 0,
    compliance: 100,
    delivered: 0,
    mistakes: 0,
    queue: [],
    fugitives: [],
    finishedPhotos: [],
    effects: [],
    log: [],
  });
  players[0].x = 250;
  players[0].y = 384;
  players[1].x = 374;
  players[1].y = 468;
  players.forEach((p) => {
    p.held = null;
    p.busy = 0;
    p.credits = 0;
    p.promotion = 0;
    p.slapFlash = 0;
  });
  for (let i = 0; i < 7; i += 1) state.queue.push(createDetainee());
  showMessage(
    "监狱里新押送来了一批犯人。你和你的狱警搭档要完成安检、拍照、编号、医疗和押送；这些犯人非常捣乱，请把场面管理好！",
    7,
    "前情提要",
    "story"
  );
  addLog("值班开始：完整收押流水线已开启。");
}

function addLog(text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
}

function showMessage(textValue, seconds = 3, title = "值班提示", kind = "notice") {
  message = textValue;
  messageTitle = title;
  messageKind = kind;
  messageTimer = seconds;
}

function startMusic() {
  if (!musicEnabled) return;
  if (!musicAudio) {
    musicAudio = new Audio("./assets/bgm.mp3");
    musicAudio.loop = true;
    musicAudio.volume = 0.08;
    musicAudio.addEventListener("error", startProceduralMusic, { once: true });
  }
  musicStarted = true;
  musicAudio.play().catch(startProceduralMusic);
  if (musicCtx?.state === "suspended") musicCtx.resume();
}

function stopMusic() {
  musicEnabled = false;
  musicStarted = false;
  if (musicAudio) musicAudio.pause();
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  if (musicCtx) {
    musicCtx.close();
    musicCtx = null;
  }
}

function toggleMusic() {
  musicEnabled = !musicEnabled;
  if (musicToggleInput) musicToggleInput.checked = musicEnabled;
  if (musicEnabled) startMusic();
  else stopMusic();
  showMessage(musicEnabled ? "轻音乐已开启" : "轻音乐已关闭", 1.4, "音乐", "notice");
}

function startProceduralMusic() {
  if (!musicEnabled || musicCtx) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  musicCtx = new AudioContext();
  const notes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 587.33];
  let i = 0;
  musicTimer = window.setInterval(() => {
    if (!musicCtx || !musicEnabled) return;
    const osc = musicCtx.createOscillator();
    const pad = musicCtx.createOscillator();
    const gain = musicCtx.createGain();
    const padGain = musicCtx.createGain();
    osc.type = "sine";
    pad.type = "triangle";
    osc.frequency.value = notes[i % notes.length];
    pad.frequency.value = notes[i % notes.length] / 2;
    gain.gain.setValueAtTime(0.0001, musicCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.024, musicCtx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, musicCtx.currentTime + 0.36);
    padGain.gain.setValueAtTime(0.0001, musicCtx.currentTime);
    padGain.gain.exponentialRampToValueAtTime(0.012, musicCtx.currentTime + 0.08);
    padGain.gain.exponentialRampToValueAtTime(0.0001, musicCtx.currentTime + 0.5);
    osc.connect(gain).connect(musicCtx.destination);
    pad.connect(padGain).connect(musicCtx.destination);
    osc.start();
    pad.start();
    osc.stop(musicCtx.currentTime + 0.38);
    pad.stop(musicCtx.currentTime + 0.52);
    i += 1;
  }, 560);
}

function near(a, b, extra = 0) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy) <= (b.r || 70) + extra;
}

function flowHint(d) {
  if (!d.searched) return "去安检门搜身";
  if (!d.inventoried) return "把违禁品/财物放进物品袋";
  if (!d.photographed) return "去聚光灯下拍收押照";
  if (!d.fingerprinted) return "去编号机贴编号";
  if (d.injured && !d.treated) return "受伤了，送医疗床";
  if (!d.stampedZone) return "去分类台盖章";
  return `押送到 ${d.stampedZone} 区牢房`;
}

function award(actor, points, reason) {
  actor.credits += points;
  actor.promotion += points;
  state.dayScore += points;
  showMessage(`${actor.name} +${points}：${reason}`, 2.6, "任务完成", "success");
  addLog(message);
}

function penalty(points, reason) {
  state.compliance = Math.max(0, state.compliance - points);
  state.comedy += Math.ceil(points / 2);
  showMessage(reason, 2.6, "突发状况", "danger");
  addLog(reason);
}

function setBusy(actor, seconds, label, done) {
  actor.busy = seconds;
  actor.busyLabel = label;
  actor.onDone = done;
}

function interact(actor) {
  if (!gameStarted || gameOver || photoMode || actor.busy > 0) return;
  if (taskMode) {
    taskAction(actor);
    return;
  }

  const d = actor.held;
  if (d && d.struggle > 0.48) {
    d.struggle = Math.max(0, d.struggle - 0.45);
    award(actor, 2, "稳住挣扎押送");
    return;
  }

  if (!d && near(actor, stations.gate)) {
    if (!state.queue.length) state.queue.push(createDetainee());
    actor.held = state.queue.shift();
    actor.held.followX = actor.x + 34;
    actor.held.followY = actor.y + 18;
    award(actor, 5, `接收 ${actor.held.name}`);
    return;
  }

  if (!d) return;

  if (near(actor, stations.search) && !d.searched) {
    startSearchTask(actor, d);
    return;
  }

  if (near(actor, stations.property) && d.searched && !d.inventoried) {
    setBusy(actor, 1.7, d.contrabandFound ? "封存违禁品" : "封财物袋", () => {
      d.inventoried = true;
      award(actor, d.contrabandFound ? 8 : 5, d.contrabandFound ? "违禁品送入物品袋" : "财物袋完成");
    });
    return;
  }

  if (near(actor, stations.photo) && d.inventoried && !d.photographed) {
    photoMode = { actor, target: d, focus: 0, focusNeed: 1.65, needle: 0.5, dir: 1 };
    showMessage("拍照任务：一人长按 Space 对焦，另一名玩家看准时机按操作键抢拍。", 5, "任务颁布", "task");
    return;
  }

  if (near(actor, stations.id) && d.photographed && !d.fingerprinted) {
    startIdTask(actor, d);
    return;
  }

  if (near(actor, stations.medical) && d.fingerprinted && d.injured && !d.treated) {
    startMedicalTask(actor, d);
    return;
  }

  if (near(actor, stations.classify) && (!d.injured || d.treated) && !d.stampedZone) {
    d.stampedZone = d.zone;
    setBusy(actor, 1.4, "分类盖章", () => award(actor, 7, `${d.name} 盖章到 ${d.zone} 区`));
    return;
  }

  for (const key of Object.keys(zones)) {
    const zone = zones[key];
    if (near(actor, zone, 12) && d.stampedZone) {
      if (key === d.stampedZone) {
        deliver(actor);
      } else {
        penalty(10, `${actor.name} 差点把 ${d.name} 送错牢房`);
      }
      return;
    }
  }

  showMessage(flowHint(d), 2.4, "下一步", "task");
}

function deliver(actor) {
  const d = actor.held;
  const fx = actor.x;
  const fy = actor.y - 72;
  actor.held = null;
  state.delivered += 1;
  const bonus = d.contrabandFound ? 3 : 0;
  const wage = 8 + bonus;
  state.dogCoins += wage;
  spawnSuccessEffect(fx, fy, wage);
  award(actor, 12 + bonus, `${d.name} 刑事流程收押完成`);
  if (Math.random() < 0.45) state.queue.push(createDetainee());
  if (state.delivered >= chapter().target) endGame();
}

function slap(actor) {
  if (!gameStarted || gameOver || actor.busy > 0) return;
  actor.slapFlash = 0.28;
  const other = players.find((p) => p !== actor);
  if (other && Math.hypot(actor.x - other.x, actor.y - other.y) < 92) {
    other.busy = Math.max(other.busy, 0.45);
    other.busyLabel = "被拍板";
    state.comedy += 2;
    award(actor, 1, "抢功劳式拍板");
    if (other.held && Math.random() < 0.28) {
      spawnFugitive(other.held, other.x, other.y);
      other.held = null;
      penalty(8, "拍板太响，嫌疑人趁乱开溜！");
    }
  }
}

function startSearchTask(actor, d) {
  taskMode = {
    type: "search",
    actor,
    target: d,
    timer: 9,
    clicks: 0,
    need: 7,
    pulse: 0,
  };
  showMessage("搜身任务：点击犯人身体，或连续按 Q 键。进度满了就算搜身完成。", 5.5, "任务颁布", "task");
}

function startIdTask(actor, d) {
  taskMode = {
    type: "id",
    actor,
    target: d,
    timer: 8,
    targetPos: 0.38 + Math.random() * 0.24,
    plate: Math.random(),
    dir: Math.random() < 0.5 ? -1 : 1,
  };
  showMessage("编号任务：犯人会闪躲，瞄准绿色区域后把超大编号贴上去。", 5, "任务颁布", "task");
}

function startMedicalTask(actor, d) {
  taskMode = {
    type: "medical",
    actor,
    target: d,
    timer: 8,
    needle: Math.random(),
    dir: 1,
    heals: 0,
    need: 2,
  };
  showMessage("医疗任务：人道主义急救启动，看准绿色区按操作键，快准狠完成治疗。", 5, "任务颁布", "task");
}

function taskAction(actor) {
  if (!taskMode || actor !== taskMode.actor) return;
  const d = taskMode.target;
  if (taskMode.type === "search") {
    taskMode.clicks += 1;
    taskMode.pulse = 0.18;
    if (taskMode.clicks >= taskMode.need) {
      d.searched = true;
      if (d.contraband) d.contrabandFound = true;
      award(actor, d.contraband ? 9 : 7, d.contraband ? `搜出 ${d.contraband}` : "搜身完成");
      taskMode = null;
    }
  }

  if (taskMode?.type === "id") {
    const diff = Math.abs(taskMode.plate - taskMode.targetPos);
    if (diff < 0.11) {
      d.fingerprinted = true;
      award(actor, 9, "精准贴上超大编号");
      taskMode = null;
    } else {
      state.comedy += 3;
      penalty(3, "编号贴歪了，脸上多了一张滑稽大标签");
      taskMode.targetPos = 0.28 + Math.random() * 0.44;
    }
  }

  if (taskMode?.type === "medical") {
    if (Math.abs(taskMode.needle - 0.5) < 0.13) {
      taskMode.heals += 1;
      if (taskMode.heals >= taskMode.need) {
        d.treated = true;
        award(actor, 8, "人道主义医疗完成");
        taskMode = null;
      }
    } else {
      penalty(2, "大针管扎歪，场面很夸张");
    }
  }
}

function shootPhoto(actor) {
  if (!photoMode) return;
  const d = photoMode.target;
  const focusScore = Math.min(1, photoMode.focus / photoMode.focusNeed);
  const aimScore = 1 - Math.min(1, Math.abs(photoMode.needle - 0.5) * 3.2);
  const score = Math.max(28, Math.round((focusScore * 0.58 + aimScore * 0.42) * 100));
  d.photographed = true;
  state.finishedPhotos.unshift({ color: d.color, score });
  state.finishedPhotos = state.finishedPhotos.slice(0, 8);
  spawnPhotoEffect(stations.photo.x, stations.photo.y - 86, score);
  award(actor || photoMode.actor, Math.round(score / 9), score > 84 ? "拍出纯狱风大片" : "完成收押照");
  photoMode = null;
}

function spawnSuccessEffect(x, y, coins = 8) {
  state.effects.push({
    x,
    y,
    age: 0,
    life: 1.35,
    text: "收监 +1",
    coins,
  });
}

function spawnPhotoEffect(x, y, score) {
  state.effects.push({
    x,
    y,
    age: 0,
    life: 1.6,
    text: "纯狱风",
    kind: "photo",
    score,
  });
}

function spawnFugitive(d, x, y) {
  d.escapeX = x + 20;
  d.escapeY = y + 10;
  d.escapeTimer = 9;
  state.fugitives.push(d);
  activeEvent = { title: "警铃大作", time: 6 };
}

function update(dt) {
  if (!gameStarted) return;
  if (!gameOver) {
    state.time -= dt;
    if (state.time <= 0) endGame();
    updateEvents(dt);
    updateQueue(dt);
    updateTask(dt);
    updatePhoto(dt);
    updateFugitives(dt);
    updateEffects(dt);
  }
  players.forEach((p) => updatePlayer(p, dt));
  if (messageTimer > 0) messageTimer -= dt;
}

function updateEffects(dt) {
  state.effects.forEach((effect) => {
    effect.age += dt;
    effect.y -= dt * 38;
  });
  state.effects = state.effects.filter((effect) => effect.age < effect.life);
}

function updateQueue(dt) {
  if (state.queue.length < 5 && Math.random() < dt * (0.45 + chapterIndex * 0.15)) state.queue.push(createDetainee());
}

function updateEvents(dt) {
  if (activeEvent) {
    activeEvent.time -= dt;
    if (activeEvent.time <= 0) activeEvent = null;
    return;
  }
  eventTimer -= dt;
  if (eventTimer > 0) return;
  eventTimer = 18 + Math.random() * 14;
  const event = randItem(["fight", "belt", "rush", "pose"]);
  if (event === "fight") {
    activeEvent = { title: "排队斗嘴", time: 8 };
    const holder = players.find((p) => p.held && !p.held.injured);
    if (holder?.held) holder.held.injured = true;
    showMessage("突发事件：排队犯人吵起来了，有人受伤，需要立刻送医疗床处理。", 4, "突发状况", "danger");
    addLog("突然打架受伤：医疗床要开工。");
  } else if (event === "belt") {
    activeEvent = { title: "传送带抽风", time: 7 };
    showMessage("突发事件：安检传送带抽风，下一次安检可能需要紧急修理。", 3.6, "突发状况", "danger");
    addLog("安检传送带开始一顿一顿，需要更快处理。");
  } else if (event === "rush") {
    activeEvent = { title: "门口扎堆", time: 8 };
    state.queue.push(createDetainee(), createDetainee());
    showMessage("突发事件：押送车又开来一批犯人，门口队列变长了。", 3.8, "突发状况", "danger");
    addLog("门口突然又送来两名嫌疑人。");
  } else {
    activeEvent = { title: "镜头焦虑", time: 7 };
    showMessage("突发事件：犯人突然开始在意证件照角度，拍照会更混乱。", 3.6, "突发状况", "danger");
    addLog("嫌疑人突然很在意证件照角度。");
  }
}

function updateTask(dt) {
  if (!taskMode) return;
  taskMode.timer -= dt;
  if (taskMode.pulse) taskMode.pulse = Math.max(0, taskMode.pulse - dt);
  if (taskMode.timer <= 0) {
    penalty(6, "小游戏超时，流程被迫重来");
    taskMode = null;
    return;
  }
  if (taskMode.type === "id") {
    taskMode.plate += taskMode.dir * dt * 0.8;
    if (taskMode.plate < 0 || taskMode.plate > 1) {
      taskMode.dir *= -1;
      taskMode.plate = Math.max(0, Math.min(1, taskMode.plate));
    }
  }
  if (taskMode.type === "medical") {
    taskMode.needle += taskMode.dir * dt * 1.4;
    if (taskMode.needle < 0 || taskMode.needle > 1) {
      taskMode.dir *= -1;
      taskMode.needle = Math.max(0, Math.min(1, taskMode.needle));
    }
  }
}

function updatePhoto(dt) {
  if (!photoMode) return;
  photoMode.needle += photoMode.dir * dt * 0.9;
  if (photoMode.needle < 0 || photoMode.needle > 1) {
    photoMode.dir *= -1;
    photoMode.needle = Math.max(0, Math.min(1, photoMode.needle));
  }
  if (keys.has("space")) photoMode.focus += dt;
  else photoMode.focus = Math.max(0, photoMode.focus - dt * 0.65);
}

function updateFugitives(dt) {
  state.fugitives.forEach((f) => {
    f.escapeTimer -= dt;
    f.escapeX += Math.sin(performance.now() / 200 + f.escapeY) * dt * 52;
    f.escapeY -= dt * 42;
  });
  state.fugitives = state.fugitives.filter((f) => {
    if (f.escapeTimer > 0 && f.escapeY > 96) return true;
    penalty(9, `${f.name} 跑出警局，警铃响到隔壁街`);
    return false;
  });
  players.forEach((p) => {
    state.fugitives.slice().forEach((f) => {
      if (Math.hypot(p.x - f.escapeX, p.y - f.escapeY) < 48) {
        state.fugitives = state.fugitives.filter((x) => x !== f);
        p.held = f;
        f.followX = p.x + 32;
        f.followY = p.y + 12;
        award(p, 9, "追回逃跑嫌疑人");
      }
    });
  });
}

function updatePlayer(p, dt) {
  if (p.busy > 0) {
    p.busy -= dt;
    if (p.busy <= 0) {
      p.busy = 0;
      const done = p.onDone;
      p.onDone = null;
      if (done) done();
    }
  }
  if (p.slapFlash > 0) p.slapFlash -= dt;

  let vx = 0;
  let vy = 0;
  if (!photoMode && !taskMode && p.busy <= 0 && !gameOver) {
    if (keys.has(p.controls.left)) vx -= 1;
    if (keys.has(p.controls.right)) vx += 1;
    if (keys.has(p.controls.up)) vy -= 1;
    if (keys.has(p.controls.down)) vy += 1;
  }
  const len = Math.hypot(vx, vy) || 1;
  p.moving = Math.hypot(vx, vy) > 0;
  if (p.moving) {
    const oldX = p.x;
    const oldY = p.y;
    p.face = vx < 0 ? -1 : vx > 0 ? 1 : p.face;
    const speed = p.held ? p.speed * (p.held.struggle > 0.45 ? 0.62 : 0.78) : p.speed;
    p.x += (vx / len) * speed * dt;
    p.y += (vy / len) * speed * dt;
    if (hitsSolid(p.x, p.y)) {
      p.x = oldX;
      p.y = oldY;
    }
  }
  p.x = Math.max(86, Math.min(1188, p.x));
  p.y = Math.max(128, Math.min(610, p.y));

  if (p.held) updateHeldFollow(p, dt);
}

function hitsSolid(x, y) {
  // Keep movement fast for the party-game prototype; props are visual guides, not hard walls.
  return false;
}

function updateHeldFollow(p, dt) {
  const d = p.held;
  d.struggle = Math.min(1, d.struggle + dt * (0.04 + (activeEvent?.title === "警铃大作" ? 0.05 : 0)));
  if (d.struggle > 0.76 && Math.random() < dt * 0.32) {
    spawnFugitive(d, p.x, p.y);
    p.held = null;
    penalty(6, `${d.name} 挣脱押送`);
    return;
  }
  const wiggle = Math.sin(performance.now() / 120 + d.id) * d.struggle * 18;
  const tx = p.x - p.face * 90 + wiggle;
  const ty = p.y + 16;
  d.followX += (tx - (d.followX || tx)) * Math.min(1, dt * 9);
  d.followY += (ty - (d.followY || ty)) * Math.min(1, dt * 9);
}

function endGame() {
  if (gameOver) return;
  gameOver = true;
  const passed = state.delivered >= chapter().target && state.compliance >= 45;
  if (passed) {
    const gain = 8 + chapterIndex * 2;
    state.reputation += gain;
    showMessage(`${chapter().title} 通过，声誉 +${gain}。按 N 下一章。`, 8, "章节结算", "success");
  } else {
    showMessage(`${chapter().title} 复盘：流程没崩，但还不算稳。按 R 重试。`, 8, "章节结算", "danger");
  }
  addLog(message);
}

function nextChapter() {
  if (!gameOver) return;
  chapterIndex = Math.min(chapters.length - 1, chapterIndex + 1);
  resetGame();
}

function roundRect(x, y, w, h, r, fill, stroke, line = 2) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.stroke();
  }
}

function text(value, x, y, size = 16, color = palette.ink, align = "left", weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function poly(points, fill, stroke, line = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.stroke();
  }
}

function prism(x, y, w, h, depth, top, front, side, stroke = "#9dbad0") {
  poly([[x, y], [x + w, y], [x + w + depth, y + depth], [x + depth, y + depth]], top, stroke);
  poly([[x, y], [x + depth, y + depth], [x + depth, y + h + depth], [x, y + h]], front, stroke);
  poly([[x + w, y], [x + w + depth, y + depth], [x + w + depth, y + h + depth], [x + w, y + h]], side, stroke);
}

function drawRoofSign(x, y, icon, color = "#4b7bec") {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#6f879b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 42);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = "rgba(32,48,64,0.14)";
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 45, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.stroke();
  drawSignIcon(icon, x, y, color);
  ctx.restore();
}

function drawSignIcon(icon, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (icon === "check") {
    text("检", 0, 1, 22, color, "center", 900);
  } else if (icon === "medical") {
    ctx.fillRect(-5, -15, 10, 30);
    ctx.fillRect(-15, -5, 30, 10);
  } else if (icon === "camera") {
    roundRect(-15, -9, 30, 22, 5, color, null);
    roundRect(-8, -15, 14, 7, 3, color, null);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(1, 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    poly([[13, -16], [21, -22], [18, -12]], color, null);
  } else if (icon === "bag") {
    roundRect(-13, -9, 26, 24, 6, color, null);
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.quadraticCurveTo(0, -18, 7, -8);
    ctx.stroke();
  } else if (icon === "id") {
    roundRect(-16, -10, 32, 22, 4, color, null);
    text("#", 0, 1, 19, "#ffffff", "center", 900);
  } else if (icon === "classify") {
    text("ABC", 0, 1, 14, color, "center", 900);
  } else if (icon === "gate") {
    text("接", 0, 1, 22, color, "center", 900);
  } else {
    text(icon, 0, 1, 18, color, "center", 900);
  }
  ctx.restore();
}

function floorToScreen(x, y) {
  return { x: x + y * 0.32, y: y * 0.82 + 78 };
}

function drawStationHalo(station) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = station.color;
  ctx.beginPath();
  ctx.ellipse(station.x, station.y + 14, station.r, station.r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMap() {
  ctx.clearRect(0, 0, W, H);
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#cdefff");
  grd.addColorStop(0.55, "#f6fbff");
  grd.addColorStop(1, "#d8eef8");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(0, 2);
  ctx.shadowColor = "rgba(57, 89, 117, 0.24)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 24;
  poly([[86, 158], [1002, 92], [1220, 590], [244, 650]], "#d6ecf8", null);
  ctx.restore();

  drawPoliceStationShell();
  drawArrivalStop();
  Object.values(stations).forEach(drawStationHalo);
  drawWorldProps();
  drawQueue();
  drawMugshotWall();
}

function nextTargetFor(player) {
  const d = player.held;
  if (!d) return stations.gate;
  if (!d.searched) return stations.search;
  if (!d.inventoried) return stations.property;
  if (!d.photographed) return stations.photo;
  if (!d.fingerprinted) return stations.id;
  if (d.injured && !d.treated) return stations.medical;
  if (!d.stampedZone) return stations.classify;
  return zones[d.stampedZone] || stations.classify;
}

function drawFootprintGuides() {
  if (!gameStarted || gameOver || taskMode || photoMode) return;
  players.forEach((p) => {
    if (p.busy > 0) return;
    const target = nextTargetFor(p);
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 64) return;
    const ux = dx / dist;
    const uy = dy / dist;
    const steps = Math.min(8, Math.floor(dist / 58));
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = p.color;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / (steps + 1);
      const x = p.x + dx * t;
      const y = p.y + dy * t;
      const side = i % 2 ? 1 : -1;
      const px = x + -uy * side * 8;
      const py = y + ux * side * 8;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.atan2(uy, ux) + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    roundRect(target.x - 72, target.y - 108, 144, 44, 10, "#fffdf6", p.color, 4);
    text("下一站", target.x, target.y - 92, 16, p.color, "center", 900);
    text(target.label || target.name || "目的地", target.x, target.y - 74, 13, "#203040", "center", 900);
    ctx.restore();
  });
}

function drawArrivalStop() {
  ctx.save();
  ctx.fillStyle = "rgba(32,48,64,0.14)";
  ctx.beginPath();
  ctx.ellipse(96, 486, 86, 22, -0.2, 0, Math.PI * 2);
  ctx.fill();

  prism(16, 184, 112, 198, 18, "#e9fbff", "#9fcbe0", "#83bed8", "#6fa9c2");
  roundRect(30, 204, 78, 36, 8, "#203040", "#ffffff", 3);
  text("押送车", 69, 222, 17, "#ffffff", "center", 900);
  roundRect(34, 252, 32, 30, 6, "#dff2ff", "#ffffff", 2);
  roundRect(75, 252, 32, 30, 6, "#dff2ff", "#ffffff", 2);
  roundRect(54, 326, 40, 16, 8, "#4b7bec", "#ffffff", 2);
  ctx.fillStyle = "#203040";
  ctx.beginPath();
  ctx.arc(38, 394, 15, 0, Math.PI * 2);
  ctx.arc(116, 394, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(38, 394, 6, 0, Math.PI * 2);
  ctx.arc(116, 394, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#6f879b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(154, 170);
  ctx.lineTo(154, 294);
  ctx.stroke();
  roundRect(101, 138, 106, 58, 12, "#fffdf6", "#eb3b5a", 5);
  text("犯人", 154, 162, 30, "#eb3b5a", "center", 900);
  text("到站", 154, 188, 22, "#203040", "center", 900);
  ctx.restore();
}

function drawPoliceStationShell() {
  poly([[116, 166], [1004, 104], [1196, 566], [246, 630]], "#fffaf0", "#9fcbe0", 3);
  for (let gx = 0; gx < 15; gx += 1) {
    const a = floorToScreen(140 + gx * 58, 132);
    const b = floorToScreen(140 + gx * 58, 650);
    ctx.strokeStyle = gx % 2 ? "rgba(80,142,178,0.12)" : "rgba(247,183,49,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (let gy = 0; gy < 10; gy += 1) {
    const a = floorToScreen(110, 150 + gy * 52);
    const b = floorToScreen(1000, 150 + gy * 52);
    ctx.strokeStyle = gy % 2 ? "rgba(80,142,178,0.12)" : "rgba(247,183,49,0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  poly([[116, 166], [1004, 104], [1004, 48], [116, 110]], palette.wall, "#9fcbe0", 3);
  poly([[1004, 104], [1196, 566], [1196, 506], [1004, 48]], "#e7f7ff", "#9fcbe0", 3);
  poly([[116, 166], [246, 630], [246, 570], [116, 110]], "#effaff", "#9fcbe0", 3);
  roundRect(148, 118, 130, 24, 8, "#4b7bec", "#ffffff");
  text("A07 收押中心", 213, 130, 15, "#ffffff", "center", 900);

  for (let i = 0; i < 8; i += 1) {
    roundRect(330 + i * 70, 86 - i * 5, 38, 24, 6, "#dff2ff", "#92bed2");
  }
  roundRect(956, 74, 38, 28, 8, "#203040", "#ffffff");
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(975, 88, 6, 0, Math.PI * 2);
  ctx.fill();
  roundRect(1006, 116, 52, 18, 9, palette.red, "#ffffff");
  text("ALARM", 1032, 125, 10, "#ffffff", "center", 900);
}

function drawWorldProps() {
  drawGateAsset(72, 294);
  drawReceptionDesk(214, 316);
  drawSecurityAsset(342, 350);
  drawPropertyAsset(506, 423);
  drawPhotoAsset(516, 196);
  drawIdAsset(702, 238);
  drawMedicalAsset(692, 430);
  drawClassifyAsset(884, 336);
  drawCellsAsset();
  drawDecor();
}

function drawGateAsset(x, y) {
  prism(x, y, 114, 44, 16, "#e9fbff", "#c7eaf7", "#a9d9eb");
  roundRect(x + 16, y - 54, 82, 62, 12, "rgba(75,123,236,0.13)", "#4b7bec", 4);
  roundRect(x + 28, y - 36, 58, 18, 9, "#ffffff", "#9fcbe0");
  text("接收", x + 57, y - 27, 13, "#31507a", "center", 900);
  drawRoofSign(x + 58, y - 70, "gate", "#4b7bec");
}

function drawReceptionDesk(x, y) {
  prism(x, y, 142, 70, 18, "#ffe6a3", "#dfb96a", "#cda45b");
  roundRect(x + 18, y + 18, 40, 24, 6, "#ffffff", "#d2bd7a");
  roundRect(x + 86, y + 16, 34, 28, 6, "#dff2ff", "#8ebbd1");
  roundRect(x + 46, y + 82, 30, 22, 6, "#9ccbdd", "#6f9bb0");
  roundRect(x + 84, y + 84, 30, 22, 6, "#f7b731", "#cf9a25");
  drawRoofSign(x + 118, y - 8, "接", "#4b7bec");
}

function drawSecurityAsset(x, y) {
  prism(x, y + 38, 152, 52, 16, "#e9fbff", "#bfe4f0", "#9ecfe1");
  for (let i = 0; i < 5; i += 1) roundRect(x + 16 + i * 25, y + 65, 18, 8, 4, "#83b5cb", null);
  roundRect(x + 50, y - 24, 54, 112, 14, "rgba(165,94,234,0.12)", "#a55eea", 4);
  ctx.strokeStyle = "#a55eea";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x + 77, y + 31, 32, 0, Math.PI * 2);
  ctx.stroke();
  text("安检", x + 76, y + 108, 13, "#7b3fc6", "center", 900);
  drawRoofSign(x + 120, y - 6, "check", "#a55eea");
}

function drawPropertyAsset(x, y) {
  prism(x, y, 120, 58, 16, "#fff0d4", "#e9b972", "#d59d55");
  roundRect(x + 22, y + 16, 76, 48, 10, "#ffffff", "#fd9644");
  roundRect(x + 34, y + 28, 52, 10, 5, "#fd9644", null);
  text("物品袋", x + 60, y + 76, 13, "#a85d17", "center", 900);
  drawRoofSign(x + 100, y - 10, "bag", "#fd9644");
}

function drawPhotoAsset(x, y) {
  prism(x, y + 46, 154, 92, 18, "#fff8df", "#dfc875", "#cbb260");
  roundRect(x + 18, y + 68, 84, 68, 7, "#efe6d0", "#aa9b77");
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = "#c4b386";
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 88 + i * 16);
    ctx.lineTo(x + 94, y + 88 + i * 16);
    ctx.stroke();
  }
  roundRect(x + 106, y + 74, 52, 36, 8, "#203040", "#f7b731", 3);
  roundRect(x + 116, y + 66, 22, 11, 4, "#203040", "#f7b731", 2);
  roundRect(x + 145, y + 79, 8, 7, 3, "#fff8df", null);
  ctx.fillStyle = "#f7b731";
  ctx.beginPath();
  ctx.arc(x + 132, y + 92, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#203040";
  ctx.beginPath();
  ctx.arc(x + 132, y + 92, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x + 128, y + 88, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,245,180,0.42)";
  poly([[x + 130, y + 14], [x + 70, y + 158], [x + 154, y + 158]], "rgba(255,245,180,0.38)", null);
  roundRect(x + 112, y + 8, 38, 18, 9, "#ffcf6b", "#d1a841");
  text("证件照", x + 78, y + 166, 13, "#8a5b00", "center", 900);
  drawRoofSign(x + 38, y + 22, "camera", "#f7b731");
}

function drawIdAsset(x, y) {
  prism(x, y + 34, 132, 78, 16, "#e8fff1", "#b8e8cc", "#8fd1a9");
  roundRect(x + 18, y + 52, 48, 48, 9, "#ffffff", "#84c6a0");
  roundRect(x + 76, y + 54, 42, 24, 6, "#203040", "#26de81");
  text("#7001", x + 97, y + 66, 10, "#ffffff", "center", 900);
  for (let i = 0; i < 4; i += 1) roundRect(x + 76 + i * 13, y + 92, 10, 16, 4, "#ffffff", "#84c6a0");
  text("贴编号", x + 66, y + 130, 13, "#0b7a44", "center", 900);
  drawRoofSign(x + 116, y + 18, "id", "#26de81");
}

function drawMedicalAsset(x, y) {
  prism(x, y + 28, 150, 82, 18, "#eef8ff", "#bfe3f7", "#8fc5e5");
  roundRect(x + 24, y + 68, 98, 32, 14, "#ffffff", "#83bce0");
  roundRect(x + 36, y + 57, 30, 18, 8, "#fce4ec", "#eb3b5a");
  ctx.fillStyle = "#eb3b5a";
  ctx.fillRect(x + 76, y + 40, 10, 28);
  ctx.fillRect(x + 67, y + 49, 28, 10);
  roundRect(x + 112, y + 42, 30, 12, 6, "#fce4ec", "#eb3b5a");
  text("医疗", x + 75, y + 128, 13, "#2777a0", "center", 900);
  drawRoofSign(x + 130, y + 18, "medical", "#eb3b5a");
}

function drawClassifyAsset(x, y) {
  prism(x, y + 32, 144, 72, 18, "#ddfff9", "#aee7dc", "#89d0c4");
  roundRect(x + 18, y + 52, 104, 36, 8, "#ffffff", "#2bcbba");
  text("A / B / C", x + 70, y + 70, 18, "#138777", "center", 900);
  roundRect(x + 48, y + 18, 42, 24, 8, "#203040", "#ffffff");
  text("分类台", x + 72, y + 122, 13, "#138777", "center", 900);
  drawRoofSign(x + 126, y + 24, "classify", "#2bcbba");
}

function drawCellsAsset() {
  const x = 1046;
  const ys = [148, 300, 452];
  const labels = ["A 区", "B 区", "C 区"];
  ys.forEach((y, i) => {
    prism(x, y + 28, 134, 92, 20, i === 0 ? "#e9fff1" : i === 1 ? "#fff4c8" : "#ffe8ee", "#d7eaf5", "#b9d5e5");
    roundRect(x + 18, y + 12, 86, 94, 10, "rgba(255,255,255,0.2)", "#5f7182", 3);
    for (let b = 0; b < 6; b += 1) roundRect(x + 26 + b * 13, y + 12, 5, 94, 2, "#5f7182", "#203040", 1);
    roundRect(x + 34, y + 48, 56, 18, 8, "#ffffff", "#9fcbe0");
    text(labels[i], x + 62, y + 57, 13, zones[["A", "B", "C"][i]].color, "center", 900);
    drawRoofSign(x + 120, y + 8, labels[i][0], zones[["A", "B", "C"][i]].color);
  });
}

function drawDecor() {
  roundRect(975, 184, 48, 330, 8, "rgba(32,48,64,0.11)", "#9dbad0");
  for (let y = 210; y < 496; y += 54) {
    ctx.fillStyle = "#ffcf6b";
    ctx.beginPath();
    ctx.arc(999, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    roundRect(246 + i * 74, 174 + i * 8, 34, 22, 6, "#dff2ff", "#9ccbdd");
  }
}

function drawQueue() {
  text("待接收队列", 112, 268, 15, "#31507a", "center", 900);
  state.queue.slice(0, 6).forEach((d, i) => drawDetainee(d, 78 + i * 21, 318 + i * 34, 0.82));
}

function drawMugshotWall() {
  roundRect(632, 96, 252, 94, 8, "rgba(255,248,223,0.9)", "#f7b731");
  text("今日狱风照片墙", 758, 116, 15, "#8a5b00", "center", 900);
  for (let i = 0; i < 8; i += 1) {
    const p = state.finishedPhotos[i];
    const x = 656 + i * 26;
    const y = 136;
    roundRect(x, y, 22, 30, 4, p ? "#ffffff" : "#efe6c9", "#d7bd63");
    if (p) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x + 11, y + 11, 8, 0, Math.PI * 2);
      ctx.fill();
      text(String(p.score), x + 11, y + 24, 8, "#203040", "center", 900);
    }
  }
}

function drawSuccessEffects() {
  state.effects.forEach((effect) => {
    const p = effect.age / effect.life;
    const scale = 1 + Math.sin(Math.min(1, p) * Math.PI) * 0.22;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.translate(effect.x, effect.y);
    ctx.scale(scale, scale);
    if (effect.kind === "photo") {
      ctx.rotate(Math.sin(p * Math.PI * 5) * 0.04);
      roundRect(-92, -32, 184, 64, 18, "#fff8de", "#f7b731", 5);
      ctx.fillStyle = "#f7b731";
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI * 2 * i) / 8 + p * 2;
        const r = 54 + Math.sin(p * Math.PI) * 14;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      roundRect(-78, -18, 42, 34, 8, "#203040", "#f7b731", 3);
      ctx.fillStyle = "#f7b731";
      ctx.beginPath();
      ctx.arc(-57, -1, 9, 0, Math.PI * 2);
      ctx.fill();
      text(effect.text, 22, 4, 32, "#8a5b00", "center", 900);
    } else {
      roundRect(-74, -28, 148, 56, 16, "#fffdf6", "#20bf6b", 4);
      drawDogCoin(-46, 0, 0.72);
      text(effect.text, 16, -5, 24, "#0b7a44", "center", 900);
      text(`狗狗币 +${effect.coins || 8}`, 26, 18, 14, "#b36b00", "center", 900);
    }
    ctx.restore();
  });
}

function drawDogCoin(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#b87912";
  ctx.beginPath();
  ctx.ellipse(3, 6, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  const coin = ctx.createRadialGradient(-8, -10, 4, 0, 0, 30);
  coin.addColorStop(0, "#fff4a8");
  coin.addColorStop(0.52, "#f7b731");
  coin.addColorStop(1, "#c77d18");
  ctx.fillStyle = coin;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8f5a0f";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-3, -2, 18, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = "rgba(138,91,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(0, 3, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-10, -4, 7, 11, -0.45, 0, Math.PI * 2);
  ctx.ellipse(10, -4, 7, 11, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,244,168,0.35)";
  ctx.beginPath();
  ctx.arc(-7, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function detaineeMotion(d) {
  const seed = Number(d.id || 0) || 1;
  const t = performance.now() / 1000;
  return {
    sway: Math.sin(t * 4.2 + seed) * 3.8,
    bob: Math.sin(t * 5.5 + seed * 0.7) * 2.2,
    tilt: Math.sin(t * 3.6 + seed * 1.3) * 0.075,
  };
}

function drawPrisonUniform(animal) {
  ctx.save();
  const w = animal === "bull" ? 50 : 44;
  if (animal === "octopus") {
    roundRect(-22, 10, 44, 25, 8, "#fffdf6", "#203040", 2);
    roundRect(-21, 16, 42, 6, 2, "#203040", null);
    roundRect(-21, 28, 42, 5, 2, "#203040", null);
  } else {
    roundRect(-w / 2, 10, w, 36, 13, "#fffdf6", "#203040", 2);
    roundRect(-w / 2 + 1, 16, w - 2, 7, 2, "#203040", null);
    roundRect(-w / 2 + 1, 31, w - 2, 7, 2, "#203040", null);
  }
  roundRect(-14, 8, 28, 13, 6, "#fffdf6", null);
  text("囚", 0, 31, 12, "#ffffff", "center", 900);
  ctx.restore();
}

function drawDogDetainee(d) {
  const breed = d.breed || "white";
  const coat = breed === "yellow" ? "#f6df93" : "#fff9ef";
  const ear = breed === "yellow" ? "#d9b86f" : "#ffd9d9";
  const outline = "#ffffff";
  const dark = "#203040";
  const outfit = d.outfit || "sweater";

  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.beginPath();
  ctx.ellipse(-3, -1, 47, 28, -0.04, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = coat;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(31, -5);
  ctx.quadraticCurveTo(54, -32, 62, -4);
  ctx.stroke();

  roundRect(-27, 8, 13, 42, 6, coat, outline, 3);
  roundRect(5, 8, 13, 42, 6, coat, outline, 3);
  roundRect(28, 8, 13, 38, 6, coat, outline, 3);
  roundRect(-16, 40, 16, 9, 5, "#f7e7c8", "#b99f7a", 1);
  roundRect(16, 39, 16, 9, 5, "#f7e7c8", "#b99f7a", 1);
  roundRect(36, 36, 16, 9, 5, "#f7e7c8", "#b99f7a", 1);

  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(7, -2, 43, 28, 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 5;
  ctx.stroke();

  drawDogOutfit(outfit);

  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(-43, -18, 24, 20, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(-60, -13, 17, 11, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 4;
  ctx.stroke();

  if (breed === "white") {
    poly([[-49, -35], [-42, -58], [-33, -34]], coat, outline, 4);
    poly([[-31, -34], [-22, -55], [-17, -29]], coat, outline, 4);
    poly([[-45, -37], [-41, -51], [-36, -35]], ear, null);
    poly([[-28, -36], [-23, -49], [-21, -32]], ear, null);
  } else {
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.ellipse(-31, -28, 10, 22, -0.55, 0, Math.PI * 2);
    ctx.ellipse(-49, -28, 9, 20, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.fillStyle = "#6b3d21";
  ctx.beginPath();
  ctx.arc(-49, -22, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-50.5, -23.8, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a2a1c";
  ctx.beginPath();
  ctx.ellipse(-68, -14, 5.5, 4.5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-58, -8, 8, 0.2, Math.PI - 0.1);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,135,160,0.42)";
  ctx.beginPath();
  ctx.arc(-39, -10, 5, 0, Math.PI * 2);
  ctx.fill();

  roundRect(-25, -27, 34, 13, 6, "#fffdf6", "#203040", 2);
  text(`#${d.id}`, -8, -20, 10, "#203040", "center", 900);
  roundRect(18, -30, 24, 14, 5, "#203040", "#fffdf6", 2);
  text("犯", 30, -23, 11, "#fffdf6", "center", 900);
  ctx.restore();
}

function drawDogOutfit(outfit) {
  if (outfit === "leather") {
    roundRect(-26, -22, 68, 39, 13, "#5a4636", "#2b2119", 3);
    roundRect(-17, -15, 18, 28, 6, "#7a5f48", null);
    roundRect(6, -15, 18, 28, 6, "#3a2b22", null);
    ctx.fillStyle = "#d8b66a";
    [-17, 4, 27].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, -6, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (outfit === "sweater") {
    roundRect(-27, -22, 70, 41, 15, "#d9c08f", "#b69963", 3);
    ctx.strokeStyle = "#b69963";
    ctx.lineWidth = 2;
    for (let x = -20; x < 40; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, -17);
      ctx.quadraticCurveTo(x + 6, -3, x, 14);
      ctx.stroke();
    }
  } else if (outfit === "royal") {
    roundRect(-28, -16, 72, 34, 14, "#d94b4b", "#9f2727", 3);
    roundRect(-35, -22, 46, 14, 8, "#fffdf6", "#203040", 2);
    ctx.fillStyle = "#203040";
    for (let x = -26; x < 4; x += 10) {
      ctx.beginPath();
      ctx.arc(x, -20, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (outfit === "armor") {
    roundRect(-28, -23, 72, 43, 14, "#cfd8e3", "#718092", 3);
    roundRect(-16, -17, 20, 32, 6, "#edf4fb", "#718092", 2);
    roundRect(9, -17, 20, 32, 6, "#aeb8c5", "#718092", 2);
  } else if (outfit === "pirate") {
    roundRect(-27, -21, 70, 39, 14, "#26395f", "#16223a", 3);
    roundRect(10, -19, 32, 36, 10, "#8d3542", null);
    ctx.fillStyle = "#f7d16b";
    ctx.fillRect(-4, -17, 5, 33);
    drawPirateHat(-41, -42);
  } else if (outfit === "floral") {
    roundRect(-29, -21, 74, 42, 16, "#f7b7cf", "#df7fa6", 3);
    ["#ff6f91", "#ffcf6b", "#69d2a5", "#ffffff"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-16 + i * 16, -6 + (i % 2) * 12, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (outfit === "wizard") {
    roundRect(-29, -21, 74, 43, 15, "#5b4bc4", "#31257a", 3);
    ctx.strokeStyle = "#d7b36a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, -16);
    ctx.lineTo(30, 15);
    ctx.stroke();
    drawWizardHat(-42, -48);
  } else {
    roundRect(-29, -22, 74, 42, 16, "#8aa6bd", "#5e7d95", 3);
    roundRect(-22, -26, 38, 18, 9, "#8aa6bd", "#5e7d95", 2);
    ctx.strokeStyle = "#fffdf6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, -13);
    ctx.lineTo(-3, 16);
    ctx.stroke();
  }
}

function drawPirateHat(x, y) {
  ctx.save();
  ctx.translate(x, y);
  poly([[-18, 5], [0, -14], [18, 5], [8, 12], [-8, 12]], "#203040", "#f7d16b", 3);
  roundRect(-18, 6, 36, 10, 5, "#d94b4b", null);
  text("×", 0, 0, 14, "#ffffff", "center", 900);
  ctx.restore();
}

function drawWizardHat(x, y) {
  ctx.save();
  ctx.translate(x, y);
  poly([[-16, 12], [0, -26], [18, 12]], "#5b4bc4", "#31257a", 3);
  roundRect(-22, 9, 42, 9, 5, "#31257a", "#d7b36a", 2);
  ctx.restore();
}

function drawDetainee(d, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const motion = detaineeMotion(d);
  ctx.translate(motion.sway, motion.bob);
  ctx.rotate(motion.tilt);
  ctx.fillStyle = "rgba(40,50,70,0.2)";
  ctx.beginPath();
  ctx.ellipse(0, 35, 27, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const animal = d.animal || "rabbit";
  if (animal === "dog") {
    drawDogDetainee(d);
    ctx.restore();
    return;
  }
  const base = animalColor(animal);
  const belly = animal === "penguin" ? "#fff8ef" : animal === "raccoon" ? "#f0f3f7" : "#fff2d9";
  const outline = "#ffffff";
  const dark = "#203040";
  const shine = "rgba(255,255,255,0.58)";

  if (animal === "octopus") {
    ctx.fillStyle = base;
    for (let i = -3; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 7, 22 + Math.abs(i) * 1.8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, -3, 29, 31, 0, 0, Math.PI * 2);
    ctx.fillStyle = base;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.ellipse(-10, -17, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    roundRect(-20, 10, animal === "bull" ? 46 : 40, 42, 15, base, outline, 4);
    roundRect(-12, 20, animal === "bull" ? 28 : 24, 22, 12, belly, null);
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(0, -8, animal === "bull" ? 27 : 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.ellipse(-10, -18, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPrisonUniform(animal);

  if (animal === "rabbit") {
    roundRect(-23, -49, 11, 31, 7, base, outline, 3);
    roundRect(12, -49, 11, 31, 7, base, outline, 3);
    roundRect(-20, -45, 5, 22, 4, "#ffc7d6", null);
    roundRect(15, -45, 5, 22, 4, "#ffc7d6", null);
  }
  if (["tiger", "fox", "bear", "raccoon"].includes(animal)) {
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(-16, -28, 9, 0, Math.PI * 2);
    ctx.arc(16, -28, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (animal === "bull") {
    poly([[-15, -29], [-39, -34], [-23, -12]], "#f8e1a3", outline, 3);
    poly([[15, -29], [39, -34], [23, -12]], "#f8e1a3", outline, 3);
    ctx.fillStyle = "#7a4a20";
    ctx.beginPath();
    ctx.arc(-12, -5, 4, 0, Math.PI * 2);
    ctx.arc(12, -5, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (animal === "tiger") {
    ctx.strokeStyle = "#7a4a20";
    ctx.lineWidth = 3;
    [-12, 0, 12].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx, -28);
      ctx.lineTo(sx - 4, -14);
      ctx.stroke();
    });
    ctx.strokeStyle = "#7a4a20";
    ctx.beginPath();
    ctx.moveTo(22, 22);
    ctx.quadraticCurveTo(42, 14, 32, -2);
    ctx.stroke();
  }
  if (animal === "fox") {
    poly([[0, -4], [-13, 9], [13, 9]], "#fff4de", null);
    ctx.strokeStyle = "#fff4de";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(21, 22);
    ctx.quadraticCurveTo(42, 7, 27, -7);
    ctx.stroke();
  }
  if (animal === "penguin") {
    ctx.fillStyle = "#fff8ef";
    ctx.beginPath();
    ctx.ellipse(0, 4, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (animal === "raccoon") {
    roundRect(-19, -16, 38, 14, 7, "rgba(32,48,64,0.52)", null);
  }

  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(-8, -10, 4.6, 0, Math.PI * 2);
  ctx.arc(8, -10, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-9.6, -11.8, 1.6, 0, Math.PI * 2);
  ctx.arc(6.4, -11.8, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = animal === "penguin" ? "#ffcf6b" : animal === "octopus" ? "#4b7bec" : "#7a4a3c";
  ctx.beginPath();
  if (animal === "penguin") poly([[0, -3], [-6, 5], [6, 5]], "#ffcf6b", null);
  else ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 7, 7, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,130,160,0.5)";
  ctx.beginPath();
  ctx.arc(-17, 1, 5.5, 0, Math.PI * 2);
  ctx.arc(17, 1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(32,48,64,0.26)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -34);
  ctx.lineTo(-37, -42);
  ctx.moveTo(30, -34);
  ctx.lineTo(37, -42);
  ctx.stroke();
  roundRect(-18, 49, 13, 7, 4, "#4b5d70", null);
  roundRect(5, 49, 13, 7, 4, "#4b5d70", null);

  if (d.injured && !d.treated) {
    roundRect(12, -31, 20, 10, 5, "#ffffff", "#eb3b5a");
    ctx.strokeStyle = "#eb3b5a";
    ctx.beginPath();
    ctx.moveTo(22, -29);
    ctx.lineTo(22, -23);
    ctx.moveTo(18, -26);
    ctx.lineTo(26, -26);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFugitives() {
  state.fugitives.forEach((f) => {
    drawDetainee(f, f.escapeX, f.escapeY, 0.9);
    roundRect(f.escapeX - 30, f.escapeY - 60, 60, 22, 5, "#fff0f0", "#eb3b5a");
    text("警铃!", f.escapeX, f.escapeY - 49, 12, "#eb3b5a", "center", 900);
  });
}

function drawSpritePlayer(p) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const t = performance.now() / 1000;
  const walkBob = p.moving ? Math.sin(t * 13) * 4 : Math.sin(t * 2.5) * 1.2;
  const walkTilt = p.moving ? Math.sin(t * 11) * 0.08 : 0;
  const slapTilt = p.slapFlash > 0 ? 0.22 * p.face : 0;
  const naturalRatio = p.sprite ? p.sprite.width / p.sprite.height : 1;
  const height = 224;
  const width = height * naturalRatio;

  ctx.save();
  ctx.translate(p.x, p.y + walkBob + (p.spriteYOffset || 0));
  ctx.rotate(walkTilt + slapTilt);
  ctx.scale(p.face, 1);
  ctx.fillStyle = "rgba(40,50,70,0.26)";
  ctx.beginPath();
  ctx.ellipse(0, 82, 64, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.filter = "drop-shadow(0 3px 0 rgba(255,255,255,0.85)) saturate(1.42) contrast(1.08)";
  ctx.drawImage(p.sprite, -width / 2, -height / 2 - 28, width, height);
  ctx.filter = "none";
  if (p.slapFlash > 0) {
    roundRect(28, -50, 54, 30, 8, "#fff0bd", "#f7b731");
    text("啪!", 55, -35, 17, "#b36b00", "center", 900);
  }
  ctx.restore();

  text(p.name, p.x, p.y + 124, 16, palette.ink, "center", 900);
}

function drawFallbackPlayer(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.face, 1);
  ctx.fillStyle = "rgba(40,50,70,0.18)";
  ctx.beginPath();
  ctx.ellipse(0, 32, 26, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(-19, 12, 38, 38, 12, p.vest, "#ffffff", 3);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(0, -5, 24, 0, Math.PI * 2);
  ctx.fill();
  roundRect(-23, -28, 46, 14, 8, "#203040", "#ffffff");
  roundRect(-15, -38, 30, 18, 8, p.vest, "#ffffff");
  ctx.fillStyle = "#ffcf6b";
  poly([[0, -34], [5, -25], [15, -25], [7, -19], [10, -9], [0, -15], [-10, -9], [-7, -19], [-15, -25], [-5, -25]], "#ffcf6b", null);
  ctx.fillStyle = "#203040";
  ctx.beginPath();
  ctx.arc(-8, -8, 3, 0, Math.PI * 2);
  ctx.arc(8, -8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(p.name, p.x, p.y + 61, 12, palette.ink, "center", 900);
}

function drawPlayer(p) {
  if (p.sprite) drawSpritePlayer(p);
  else drawFallbackPlayer(p);
  if (p.busy > 0) {
    roundRect(p.x - 64, p.y - 92, 128, 28, 7, "#fffdf6", p.color);
    text(p.busyLabel, p.x, p.y - 78, 13, p.color, "center", 900);
  }
}

function promptFor(p) {
  if (!gameStarted || gameOver || photoMode) return "";
  const d = p.held;
  if (!d && near(p, stations.gate)) return `${p.name} 操作：接收`;
  if (!d) return "";
  if (d.struggle > 0.48) return "操作：稳住押送";
  if (near(p, stations.search) && !d.searched) return "操作：安检";
  if (near(p, stations.property) && d.searched && !d.inventoried) return "操作：封物品袋";
  if (near(p, stations.photo) && d.inventoried && !d.photographed) return "操作：拍照";
  if (near(p, stations.id) && d.photographed && !d.fingerprinted) return "操作：贴编号";
  if (near(p, stations.medical) && d.fingerprinted && d.injured && !d.treated) return "操作：医疗";
  if (near(p, stations.classify) && (!d.injured || d.treated) && !d.stampedZone) return "操作：分类盖章";
  for (const key of Object.keys(zones)) {
    if (near(p, zones[key], 16) && d.stampedZone) return `操作：送入 ${key} 区`;
  }
  return flowHint(d);
}

function drawPrompts() {
  players.forEach((p) => {
    const value = promptFor(p);
    if (!value) return;
    roundRect(p.x - 92, p.y - 116, 184, 32, 7, "#fffdf6", p.color);
    text(value, p.x, p.y - 100, 14, p.color, "center", 900);
  });
}

function drawHUD() {
  roundRect(24, 12, 760, 36, 8, "rgba(255,255,255,0.94)", "#c2d9ea");
  text(`房间 ${state.room}`, 44, 30, 15, "#31507a");
  text(`倒计时 ${Math.ceil(state.time)}s`, 138, 30, 15);
  text(`收押 ${state.delivered}/${chapter().target}`, 264, 30, 15);
  text(`即时分 ${state.dayScore}`, 386, 30, 15, "#b36b00");
  text(`声誉 ${state.reputation}`, 506, 30, 15, "#0b7a44");
  text(`名场面 ${state.comedy}`, 612, 30, 15, "#8a4bd6");
  text(`合规 ${state.compliance}`, 730, 30, 15, state.compliance < 50 ? "#eb3b5a" : "#203040");

  roundRect(808, 12, 430, 36, 8, activeEvent ? "#fff0f0" : "#f4fbff", activeEvent ? "#eb3b5a" : "#c2d9ea");
  text(activeEvent ? `${activeEvent.title} ${Math.ceil(activeEvent.time)}s` : `下一事件 ${Math.ceil(eventTimer)}s`, 828, 30, 15, activeEvent ? "#eb3b5a" : "#31507a");

  drawDogCoinHUD();
  drawMusicControl();
  drawCards();
  drawLog();
}

function drawDogCoinHUD() {
  roundRect(24, 54, 170, 42, 10, "rgba(255,253,246,0.94)", "#f7b731", 3);
  drawDogCoin(52, 75, 0.55);
  text("狗狗币", 86, 70, 13, "#8a5b00", "left", 900);
  text(String(state.dogCoins), 86, 88, 18, "#203040", "left", 900);
}

function drawMusicControl() {
  const x = 1096;
  const y = 58;
  const on = musicEnabled;
  roundRect(x, y, 136, 38, 10, on ? "#fff8de" : "#f4fbff", on ? "#f7b731" : "#c2d9ea", 3);
  ctx.fillStyle = on ? "#f7b731" : "#9fb7cb";
  ctx.beginPath();
  ctx.arc(x + 25, y + 19, 12, 0, 6.283);
  ctx.fill();
  text(on ? "♪" : "×", x + 25, y + 24, 17, "#ffffff", "center", 900);
  text(on ? "音乐开" : "音乐关", x + 76, y + 22, 15, on ? "#8a5b00" : "#617489", "center", 900);
}

function drawCards() {
  roundRect(18, 604, 328, 82, 8, "#ffffff", "#c2d9ea");
  text("双人手牌", 36, 626, 15, "#31507a");
  players.forEach((p, i) => {
    const x = 36 + i * 154;
    const d = p.held;
    text(`${p.name} 功劳 ${p.credits}`, x, 650, 13, p.color);
    text(d ? `${d.name} #${d.id}` : "空手", x, 670, 12);
  });
}

function drawLog() {
  roundRect(926, 574, 312, 112, 8, "#ffffff", "#c2d9ea");
  text("值班广播", 946, 596, 15, "#31507a");
  state.log.slice(0, 5).forEach((line, i) => {
    text(line, 946, 620 + i * 16, 11, i === 0 ? "#203040" : "#657789");
  });
}

function wrapLines(value, maxWidth, font) {
  ctx.font = font;
  const chars = String(value || "").split("");
  const lines = [];
  let line = "";
  chars.forEach((ch) => {
    const next = line + ch;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawBigMessage() {
  if (messageTimer <= 0 || !message) return;
  const t = Math.max(0, Math.min(1, messageTimer / 0.32));
  const pop = messageTimer > 1 ? 1 : 0.86 + Math.sin(t * Math.PI) * 0.14;
  const width = 840;
  const color = messageKind === "danger" ? "#eb3b5a" : messageKind === "success" ? "#20bf6b" : messageKind === "story" ? "#4b7bec" : "#f7b731";
  const lines = wrapLines(message, width - 132, '900 34px "Microsoft YaHei", "PingFang SC", sans-serif');
  const height = 112 + lines.length * 42;
  const x = W / 2;
  const y = 138;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, messageTimer * 2.4);
  ctx.fillStyle = "rgba(32,48,64,0.18)";
  roundRect(-width / 2 + 10, -height / 2 + 12, width, height, 12, "rgba(32,48,64,0.18)", null);
  roundRect(-width / 2, -height / 2, width, height, 12, "rgba(255,253,246,0.99)", color, 5);
  roundRect(-width / 2 + 24, -height / 2 + 25, 66, 66, 33, color, "#ffffff", 4);
  text(messageKind === "story" ? "序" : "!", -width / 2 + 57, -height / 2 + 58, 38, "#ffffff", "center", 900);
  text(messageTitle, -width / 2 + 112, -height / 2 + 40, 23, color, "left", 900);
  lines.forEach((line, i) => {
    text(line, -width / 2 + 112, -height / 2 + 82 + i * 42, 33, "#203040", "left", 900);
  });
  ctx.restore();
}

function drawPhotoMode() {
  if (!photoMode) return;
  ctx.save();
  ctx.fillStyle = "rgba(32, 48, 64, 0.58)";
  ctx.fillRect(0, 0, W, H);
  roundRect(322, 70, 636, 532, 12, "#fffdf6", "#f7b731");
  text("收押照拍摄", 640, 110, 30, "#b36b00", "center", 900);
  text("长按 Space 对焦，绿框越准分越高；队友可按操作键抢快门", 640, 148, 15, "#203040", "center");
  roundRect(452, 186, 376, 292, 6, "#f0ead8", "#203040");
  ctx.strokeStyle = "#b2a783";
  for (let y = 226; y <= 420; y += 38) {
    ctx.beginPath();
    ctx.moveTo(452, y);
    ctx.lineTo(828, y);
    ctx.stroke();
  }
  const blur = Math.max(0, 1 - photoMode.focus / photoMode.focusNeed);
  ctx.save();
  ctx.globalAlpha = 1 - blur * 0.45;
  drawDetainee(photoMode.target, 640, 318, 2.35);
  ctx.restore();
  if (blur > 0.18) {
    ctx.fillStyle = `rgba(255,255,255,${blur * 0.34})`;
    ctx.fillRect(452, 186, 376, 292);
  }
  roundRect(572, 424, 136, 38, 5, "#203040", null);
  text(`#${photoMode.target.id}`, 640, 443, 24, "#fff", "center", 900);
  roundRect(438, 520, 404, 18, 8, "#d8e4ef", null);
  roundRect(608, 515, 64, 28, 8, "rgba(32,191,107,0.45)", "#20bf6b");
  const nx = 438 + photoMode.needle * 404;
  poly([[nx, 506], [nx - 11, 550], [nx + 11, 550]], "#203040", null);
  roundRect(500, 558, 280, 18, 8, "#d8e4ef", null);
  roundRect(500, 558, 280 * Math.min(1, photoMode.focus / photoMode.focusNeed), 18, 8, "#45aaf2", null);
  text("Space 对焦 / E 或 Enter 抢拍", 640, 592, 17, "#203040", "center", 900);
  ctx.restore();
}

function drawTaskMode() {
  if (!taskMode) return;
  ctx.save();
  ctx.fillStyle = "rgba(32, 48, 64, 0.52)";
  ctx.fillRect(0, 0, W, H);
  roundRect(280, 86, 720, 520, 12, "#fffdf6", "#45aaf2");
  const d = taskMode.target;
  const actor = taskMode.actor;
  const title = taskMode.type === "search" ? "传送带安检" : taskMode.type === "id" ? "贴编号" : "医疗救助";
  text(title, 640, 130, 34, "#203040", "center", 900);
  text(`${actor.name} 正在处理 ${d.name}  #${d.id}`, 640, 170, 17, "#657789", "center", 900);
  text(`剩余 ${Math.ceil(taskMode.timer)}s`, 640, 572, 20, "#eb3b5a", "center", 900);

  if (taskMode.type === "search") {
    const hitScale = 2.15 + (taskMode.pulse ? 0.16 : 0);
    text("点犯人身体的大圈，或连续按 Q 键完成搜身", 640, 214, 24, "#203040", "center", 900);
    text("每点一次进度加一格，搜到违禁品会自动提醒", 640, 244, 17, "#657789", "center", 900);
    roundRect(404, 306, 472, 46, 12, "#d8e4ef", "#8fb1c9");
    for (let x = 422; x < 858; x += 42) roundRect(x, 322 + Math.sin((performance.now() + x * 10) / 180) * 3, 26, 8, 4, "#8fb1c9", null);
    roundRect(580, 266, 120, 194, 10, "rgba(165,94,234,0.12)", "#a55eea");
    text("安检门", 640, 286, 16, "#7b3fc6", "center", 900);
    ctx.save();
    ctx.strokeStyle = taskMode.pulse ? "#20bf6b" : "#f7b731";
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(640, 388, 136, 112, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawDetainee(d, 640 + Math.sin(performance.now() / 110) * 7, 382, hitScale);
    const progress = taskMode.clicks / taskMode.need;
    roundRect(444, 506, 392, 30, 15, "#d8e4ef", null);
    roundRect(444, 506, 392 * progress, 30, 15, "#20bf6b", null);
    text(`搜身进度 ${taskMode.clicks}/${taskMode.need}`, 640, 524, 18, "#203040", "center", 900);
    text(d.contraband ? "完成后自动封存可疑物品" : "完成后进入物品袋环节", 640, 554, 17, "#657789", "center", 900);
  }

  if (taskMode.type === "id") {
    text("瞄准会闪躲的胸牌区，按操作键把编号贴上", 640, 224, 20, "#203040", "center", 900);
    drawDetainee(d, 640 + Math.sin(performance.now() / 210) * 28, 336, 2.2);
    const barX = 470;
    roundRect(barX, 440, 340, 18, 8, "#d8e4ef", null);
    const targetX = barX + taskMode.targetPos * 340;
    roundRect(targetX - 36, 434, 72, 30, 8, "rgba(32,191,107,0.42)", "#20bf6b");
    const plateX = barX + taskMode.plate * 340;
    roundRect(plateX - 42, 395, 84, 34, 5, "#203040", "#f7b731");
    text(`#${d.id}`, plateX, 412, 16, "#fff", "center", 900);
  }

  if (taskMode.type === "medical") {
    text("人道主义救助站：绿色区按操作键，荒诞但有效", 640, 224, 20, "#203040", "center", 900);
    drawDetainee(d, 640, 326, 2.1);
    roundRect(706, 306, 92, 34, 15, "#fce4ec", "#eb3b5a");
    text("超大针管", 752, 323, 12, "#eb3b5a", "center", 900);
    roundRect(480, 430, 320, 20, 10, "#d8e4ef", null);
    roundRect(600, 424, 80, 32, 10, "rgba(32,191,107,0.48)", "#20bf6b");
    const nx = 480 + taskMode.needle * 320;
    poly([[nx, 416], [nx - 12, 466], [nx + 12, 466]], "#eb3b5a", null);
    text(`稳定 ${taskMode.heals}/${taskMode.need}`, 640, 486, 18, "#20bf6b", "center", 900);
  }
  ctx.restore();
}

function render() {
  drawMap();
  drawFootprintGuides();
  const actors = [
    ...state.fugitives.map((f) => ({ y: f.escapeY, draw: () => {
      drawDetainee(f, f.escapeX, f.escapeY, 0.9);
      roundRect(f.escapeX - 30, f.escapeY - 60, 60, 22, 5, "#fff0f0", "#eb3b5a");
      text("警铃!", f.escapeX, f.escapeY - 49, 12, "#eb3b5a", "center", 900);
    } })),
    ...players.map((p) => ({ y: p.y, draw: () => drawPlayer(p) })),
    ...players
      .filter((p) => p.held)
      .map((p) => ({
        y: p.y - 8,
        draw: () => drawDetainee(p.held, p.held.followX || p.x - p.face * 90, p.held.followY || p.y + 16, 0.82),
      })),
  ];
  actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
  drawPrompts();
  drawSuccessEffects();
  drawHUD();
  drawBigMessage();
  drawPhotoMode();
  drawTaskMode();
  if (gameOver) drawGameOver();
}

function drawGameOver() {
  ctx.fillStyle = "rgba(32,48,64,0.48)";
  ctx.fillRect(0, 0, W, H);
  roundRect(408, 226, 464, 238, 12, "#fffdf6", "#f7b731");
  const passed = state.delivered >= chapter().target && state.compliance >= 45;
  text(passed ? "章节通过" : "今日复盘", 640, 280, 34, passed ? "#20bf6b" : "#eb3b5a", "center", 900);
  text(`收押 ${state.delivered}/${chapter().target}  即时分 ${state.dayScore}`, 640, 330, 18, "#203040", "center");
  text(`声誉 ${state.reputation}  名场面 ${state.comedy}  合规 ${state.compliance}`, 640, 364, 18, "#203040", "center");
  text(passed ? "按 N 下一章 / R 重试" : "按 R 重试", 640, 412, 16, "#657789", "center");
}

function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

function startGame() {
  players[0].name = (p1NameInput?.value || "蓝帽").trim().slice(0, 8) || "蓝帽";
  players[1].name = (p2NameInput?.value || "红章").trim().slice(0, 8) || "红章";
  state.room = (roomCodeInput?.value || "A07").trim().toUpperCase().slice(0, 8) || "A07";
  musicEnabled = Boolean(musicToggleInput?.checked);
  startMusic();
  overlay.classList.add("hidden");
  gameStarted = true;
  resetGame();
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const code = event.code.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "space"].includes(key) || code === "space") event.preventDefault();
  keys.add(code);
  if (code === "space") keys.add("space");

  if (photoMode && (code === players[0].controls.action || code === players[1].controls.action || code === "space")) {
    const actor = players.find((p) => code === p.controls.action) || photoMode.actor;
    if (code !== "space" || photoMode.focus >= photoMode.focusNeed * 0.45) shootPhoto(actor);
  }

  if (taskMode?.type === "search") {
    if (code === "keyq") {
      taskAction(taskMode.actor);
      return;
    }
  }

  if (code === players[0].controls.action) interact(players[0]);
  if (code === players[1].controls.action) interact(players[1]);
  if (code === players[0].controls.slap) slap(players[0]);
  if (code === players[1].controls.slap || code === "shiftright") slap(players[1]);

  if (gameOver && code === "keyr") resetGame();
  if (gameOver && code === "keyn") nextChapter();
});

canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  if (gameStarted && point.x >= 1096 && point.x <= 1232 && point.y >= 58 && point.y <= 96) {
    toggleMusic();
    return;
  }
  if (!taskMode || taskMode.type !== "search") return;
  const dx = point.x - 640;
  const dy = point.y - 382;
  if (Math.hypot(dx / 150, dy / 126) <= 1.1) {
    taskAction(taskMode.actor);
  }
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

window.addEventListener("keyup", (event) => {
  const code = event.code.toLowerCase();
  keys.delete(code);
  if (code === "space") keys.delete("space");
});

startButton?.addEventListener("click", startGame);
musicToggleInput?.addEventListener("change", () => {
  musicEnabled = Boolean(musicToggleInput.checked);
  if (musicEnabled && gameStarted) startMusic();
  if (!musicEnabled) stopMusic();
});

window.__huNaoPrisonDebug = () => ({
  gameStarted,
  gameOver,
  photoMode: Boolean(photoMode),
  taskMode: taskMode?.type || "",
  players: players.map((p) => ({
    name: p.name,
    x: Math.round(p.x),
    y: Math.round(p.y),
    held: p.held ? { name: p.held.name, searched: p.held.searched, inventoried: p.held.inventoried, photographed: p.held.photographed, fingerprinted: p.held.fingerprinted, treated: p.held.treated, stampedZone: p.held.stampedZone } : null,
    busy: Number(p.busy.toFixed(2)),
  })),
  queue: state.queue.length,
  delivered: state.delivered,
  dogCoins: state.dogCoins,
  message,
});

loadCharacterSprites();
requestAnimationFrame(loop);
