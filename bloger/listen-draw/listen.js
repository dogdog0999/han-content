// 收音畫圖的核心：聽到開始訊號後，把藏在高音裡的圖畫到 canvas。
// game/index.html 和 song/live.html 共用。song = { low, high, seconds, rangeDb, pilot }，由 make.py 寫出。
// onState：waiting（等歌）、drawing、done。onSignal：等歌時開始訊號比旁邊大幾分貝。onFrame：每格的原始頻譜，另附 analyser。
// 暫停就是 open() 給的 AudioContext 呼叫 suspend()：歌和對時一起停住，resume() 接著畫。
// 自己播歌的頁面在開播時呼叫 expect(時間)：聽得到訊號才畫，但對時用開播時間，訊號認得晚也不會偏掉。
const MAX_LATENCY = 0.35; // 喇叭到麥克風最多算延遲幾秒
const RESUME_SKIP = 0.3; // 接著播的頭一小段麥克風還沒聽到歌，不畫，讓前一條補上

function createPainter({ canvas, onState = () => {}, onSignal = () => {}, onFrame = () => {}, onClose = () => {} }) {
  const pic = canvas.getContext("2d");
  const COLS = canvas.width;
  const ROWS = canvas.height;
  let audio = null; // 收音中的東西
  let opening = null; // 正在開麥克風
  let closed = 0; // 關過幾次：開到一半被關掉的那次要自己收掉
  let song = null;
  let state = "idle";
  let sums, counts, noise, pending, lastHeard, t0, drawn, margins, expected, since;

  function setState(next) {
    state = next;
    onState(next);
  }

  function reset(nextSong) {
    song = nextSong;
    sums = Array.from({ length: COLS }, () => new Float64Array(ROWS));
    counts = new Array(COLS).fill(0);
    noise = null; // 歌開始前，各列本來就有的底噪
    pending = [];
    since = []; // 開播後的每一格，認出訊號後補畫
    expected = null;
    margins = [];
    drawn = 0;
    pic.clearRect(0, 0, COLS, ROWS);
    setState("waiting");
  }

  function render() {
    const clean = (v, y) => (noise ? Math.max(v - noise[y], noise[y] * 0.1) : v);
    const db = sums.map((col, i) => (counts[i] ? Array.from(col, (v, y) => 10 * Math.log10(clean(v / counts[i], y) + 1e-20)) : null));
    const values = db.filter(Boolean).flat().sort((a, b) => a - b);
    if (!values.length) return;
    const top = values[Math.floor(values.length * 0.99)];
    const image = pic.createImageData(COLS, ROWS);
    let last = null;
    for (let x = 0; x < COLS; x++) {
      const col = db[x] ?? (counts.slice(x).some(Boolean) ? last : null); // 漏掉的直條沿用前一條
      last = col;
      for (let y = 0; y < ROWS; y++) {
        const gray = col ? Math.max(0, Math.min(255, ((col[y] - top + song.rangeDb) / song.rangeDb) * 255)) : 0;
        const i = (y * COLS + x) * 4;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = gray;
        image.data[i + 3] = 255;
      }
    }
    pic.putImageData(image, 0, 0);
  }

  function addColumn(x, values) {
    for (let y = 0; y < ROWS; y++) sums[x][y] += values[y];
    counts[x]++;
  }

  function frame(mine) {
    if (audio !== mine) return; // 關掉又重開時，舊的那圈到這裡就停
    const { analyser, data, context } = audio;
    if (context.state !== "running") {
      audio.paused = true; // 暫停中：不聽也不畫
    } else {
      if (audio.paused) {
        audio.paused = false;
        audio.skipUntil = context.currentTime + RESUME_SKIP;
        listenTo(audio); // 暫停過的輸入節點可能只剩靜音，重接一條
      }
      analyser.getFloatFrequencyData(data);
      const hz = context.sampleRate / analyser.fftSize;
      onFrame(data, hz, analyser);
      const listening = (state === "waiting" || state === "drawing") && context.currentTime >= audio.skipUntil;
      if (listening) listen(data, hz, context.currentTime - analyser.fftSize / 2 / context.sampleRate);
    }
    requestAnimationFrame(() => frame(mine));
  }

  // now 是這一格聲音實際的時間
  function listen(data, hz, now) {
    const power = (f) => {
      const k = f / hz;
      const i = Math.floor(k);
      return 10 ** (data[i] / 10) * (1 - (k - i)) + 10 ** (data[i + 1] / 10) * (k - i);
    };
    const values = () => Array.from({ length: ROWS }, (_, y) => power(song.high - (y / (ROWS - 1)) * (song.high - song.low)));
    const column = (t) => Math.floor(((t - t0) / song.seconds) * COLS);

    if (state === "drawing") {
      const x = column(now);
      if (x >= COLS) {
        render();
        setState("done");
        return;
      }
      addColumn(Math.max(0, x), values());
      if (now - drawn > 0.1) {
        render();
        drawn = now;
      }
      return;
    }

    // 開始訊號是單一個音：它那一格要比左右鄰居大很多
    const k = Math.round(song.pilot / hz);
    const sides = [...data.slice(k - 20, k - 6), ...data.slice(k + 7, k + 21)].sort((a, b) => a - b);
    const margin = Math.max(...data.slice(k - 2, k + 3)) - sides[sides.length >> 1];
    margins.push(Math.round(margin));
    if (margins.length > 60) margins.shift();
    onSignal([...margins].sort((a, b) => a - b)[margins.length >> 1]);

    const playing = expected !== null && now >= expected;
    if (playing) since.push({ t: now, values: values() });

    // 偶爾漏一兩格沒關係，連續 0.1 秒沒聽到才重來
    const heard = margin > 14;
    if (heard) lastHeard = now;
    if (heard || (pending.length && now - lastHeard < 0.1)) {
      pending.push({ t: now, values: values() });
      if (now - pending[0].t >= 0.3) {
        t0 = expected === null ? pending[0].t : Math.min(pending[0].t, expected + MAX_LATENCY);
        const frames = expected === null ? pending : since.filter((f) => f.t >= t0);
        for (const f of frames) addColumn(Math.max(0, column(f.t)), f.values);
        setState("drawing");
      }
      return;
    }
    pending = [];
    // 麥克風剛打開那一秒是靜音，不能拿來當底噪
    if (!playing && audio.context.currentTime - audio.started > 1) {
      const v = values();
      noise = noise ? noise.map((n, y) => n * 0.95 + v[y] * 0.05) : v;
    }
  }

  function close() {
    closed++;
    opening = null;
    if (!audio) return;
    audio.stream.getTracks().forEach((t) => t.stop());
    audio.context.close();
    audio = null;
    onClose();
  }

  async function open() {
    if (audio) return audio.context;
    opening ??= start().finally(() => (opening = null));
    return opening;
  }

  function listenTo(mic) {
    mic.input?.disconnect();
    mic.input = mic.context.createMediaStreamSource(mic.stream);
    mic.input.connect(mic.analyser);
  }

  async function start() {
    const mine = closed;
    const context = new AudioContext();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch (error) {
      context.close();
      throw error;
    }
    // 等你按「允許」的期間可能已經按了停止
    if (mine !== closed) {
      stream.getTracks().forEach((t) => t.stop());
      context.close();
      throw new DOMException("cancelled", "AbortError");
    }
    await context.resume();
    navigator.wakeLock?.request("screen").catch(() => {});
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0;
    audio = { context, stream, analyser, input: null, data: new Float32Array(analyser.frequencyBinCount), started: context.currentTime, paused: false, skipUntil: 0 };
    listenTo(audio);
    const mic = audio;
    requestAnimationFrame(() => frame(mic));
    return context;
  }

  // 切走分頁就放開麥克風，不在背景偷聽
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) close();
  });

  function expect(time) {
    expected = time;
  }

  return { open, reset, expect, close, get state() { return state; } };
}
