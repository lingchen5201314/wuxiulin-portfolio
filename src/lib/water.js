/**
 * 首屏「搅动水」效果：把视频当纹理，套一层水波折射 shader。
 * 指针移动时只有指针附近一小片画面跟着晃，划过还会留下很小的涟漪。
 * 拿不到 WebGL 时返回 null，页面自动退回原来的视频背景。
 */
const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform sampler2D uVideo;
uniform vec2 uCover;
uniform vec2 uPointer;
uniform vec2 uFlow;
uniform float uPush;
uniform float uAspect;
uniform vec4 uRipples[8];
uniform float uTime;
varying vec2 vUv;

vec2 toTex(vec2 p) {
  return p * uCover + (1.0 - uCover) * 0.5;
}

void main() {
  vec2 p = vUv;
  vec2 disp = vec2(0.0);

  // 局部涟漪：指针划过的位置向外扩散、很快衰减
  for (int i = 0; i < 8; i++) {
    vec4 r = uRipples[i];
    float age = r.z;
    if (r.w <= 0.0 || age > 2.0) continue;
    vec2 d = p - r.xy;
    float dist = length(d) + 0.0001;
    float k = clamp(1.0 - age / 1.2, 0.0, 1.0);
    float ring = sin(dist * 34.0 - age * 7.0);
    float env = exp(-dist * 26.0) * k * k * r.w;
    disp += (d / dist) * ring * env;
  }

  // 只搅动指针周围很小一片：低频波纹 + 被推开的环形扰动 + 指针速度带来的冲刷
  vec2 q = p - uPointer;
  q.x *= uAspect;
  float d = length(q) + 0.0001;
  float near = exp(-d * 30.0);

  vec2 wave = vec2(
    sin(p.y * 8.0 + p.x * 3.2 - uTime * 1.5),
    cos(p.x * 7.0 - p.y * 2.8 + uTime * 1.1)
  );
  vec2 dir = q / d;
  float ring = sin(d * 9.0 - uTime * 2.4);

  float drive = uPush;
  disp += (wave * 0.06 + dir * ring * 0.045) * near * drive * 0.5;
  disp += uFlow * drive * near * 0.1;

  // 平时不再整幅呼吸，只留指针附近这一下
  vec2 off = disp * 0.011;
  vec3 c;
  c.r = texture2D(uVideo, toTex(p + off * 1.03)).r;
  c.g = texture2D(uVideo, toTex(p + off)).g;
  c.b = texture2D(uVideo, toTex(p + off * 0.97)).b;

  // 涟漪边缘稍微提亮，像水面反光
  float sheen = clamp(length(disp) * 0.2, 0.0, 0.07);
  c += sheen * vec3(0.62, 0.78, 1.0);
  // 与 .hero__video 相同的调色直接放进 shader，避免全屏 canvas 再套 CSS filter
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, 0.74);
  c = (c - 0.5) * 1.04 + 0.5;
  c *= 0.6;
  gl_FragColor = vec4(c, 1.0);
}
`;

export function createWater(canvas, video) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
  });
  if (!gl) return null;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("water shader:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("water link:", gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

  const uCover = gl.getUniformLocation(prog, "uCover");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uRipples = gl.getUniformLocation(prog, "uRipples");
  const uPointer = gl.getUniformLocation(prog, "uPointer");
  const uFlow = gl.getUniformLocation(prog, "uFlow");
  const uPush = gl.getUniformLocation(prog, "uPush");
  const uAspect = gl.getUniformLocation(prog, "uAspect");

  const rippleData = new Float32Array(32);
  const ripples = [];
  const pointer = { x: 0.5, y: 0.5 };
  const flow = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastMove = -10;
  let aspect = 1.6;
  let ready = false;
  let coverX = 1;
  let coverY = 1;

  const resize = () => {
    // 水波是柔和折射，用 0.65 分辨率渲染即可，片段着色开销降约一半
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * 0.65;
    const w = Math.round(canvas.clientWidth * dpr) || 1;
    const h = Math.round(canvas.clientHeight * dpr) || 1;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    aspect = w / h;

    const vw = video.videoWidth || 16;
    const vh = video.videoHeight || 9;
    const ca = w / h;
    const va = vw / vh;
    coverX = ca < va ? ca / va : 1;
    coverY = ca < va ? 1 : va / ca;
  };

  const addRipple = (nx, ny, amp) => {
    ripples.push({ x: nx, y: ny, born: performance.now() / 1000, amp });
    while (ripples.length > 4) ripples.shift();
  };

  /* 指针位置与速度（uv/秒），速度会被平滑，停手后自己归零 */
  const setPointer = (nx, ny, vx, vy) => {
    pointer.x = nx;
    pointer.y = ny;
    flow.tx = Math.max(-1.2, Math.min(1.2, vx));
    flow.ty = Math.max(-1.2, Math.min(1.2, vy));
    lastMove = performance.now() / 1000;
  };

  const render = (nowSec) => {
    if (!ready) return;
    resize();

    rippleData.fill(0);
    for (let i = 0; i < ripples.length; i++) {
      const r = ripples[i];
      rippleData[i * 4] = r.x;
      rippleData[i * 4 + 1] = r.y;
      rippleData[i * 4 + 2] = nowSec - r.born;
      rippleData[i * 4 + 3] = r.amp;
    }

    // 指针停下后，推力在 0.9 秒左右退掉
    const idle = nowSec - lastMove;
    const push = idle < 0 ? Math.exp(idle * 9) : Math.exp(-idle * 1.1);
    const k = 0.1 + push * 0.9;
    flow.x += (flow.tx - flow.x) * k;
    flow.y += (flow.ty - flow.y) * k;
    flow.tx *= 0.62;
    flow.ty *= 0.62;

    if (video.readyState >= 2) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    }

    gl.uniform2f(uCover, coverX, coverY);
    gl.uniform1f(uTime, nowSec);
    gl.uniform4fv(uRipples, rippleData);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.uniform2f(uFlow, flow.x, flow.y);
    gl.uniform1f(uPush, push);
    gl.uniform1f(uAspect, aspect);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const markReady = () => {
    ready = true;
    lastMove = performance.now() / 1000;
  };

  // 指针停下且涟漪消散后再停止重绘，静止时无需继续上传视频纹理
  const isIdle = (nowSec) => {
    if (ripples.some((r) => nowSec - r.born < 2.0)) return false;
    return nowSec - lastMove > 1.5;
  };

  const destroy = () => {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };

  return { addRipple, setPointer, render, markReady, resize, isIdle, destroy };
}
