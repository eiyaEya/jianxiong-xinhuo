function showBronze(indices, positions, coordinates, normals, texture) {
  const canvas = document.querySelector('#bust');
  const monument = document.querySelector('#monument');
  const enlarge = document.querySelector('#enlarge');
  const reset = document.querySelector('#reset-view');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  const guide = document.querySelector('#guide');
  if (matchMedia('(pointer:coarse)').matches) document.querySelector('#zoom-text').textContent = '双指缩放';

  function expand(value) {
    document.body.classList.toggle('inspecting', value);
    const label = value ? '退出放大' : '放大观赏';
    enlarge.title = label;
    enlarge.setAttribute('aria-label', label);
    enlarge.querySelector('use').setAttribute('href', value ? '#less' : '#expand');
    monument.toggleAttribute('data-open', value);
    document.querySelectorAll('header, .room, footer, .inscription, .scroll').forEach(part => part.inert = value);
    reset.click();
    enlarge.focus({ preventScroll: true });
  }
  enlarge.onclick = () => expand(!monument.hasAttribute('data-open'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && monument.hasAttribute('data-open')) expand(false);
  });

  function still() {
    canvas.hidden = true;
    reset.hidden = true;
    document.querySelector('.turn').style.display = 'none';
    guide.textContent = '吴健雄铜像 · 静态展陈';
    monument.classList.remove('ready');
  }
  if (!gl) return still();
  canvas.addEventListener('webglcontextlost', still);

  const program = gl.createProgram();
  function shader(type, source) {
    const part = gl.createShader(type);
    gl.shaderSource(part, source);
    gl.compileShader(part);
    gl.attachShader(program, part);
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec3 point, normal;
    attribute vec2 coords;
    uniform vec3 view;
    varying vec2 uv;
    varying vec3 surface;
    void main(){
      float left = sin(view.x), front = cos(view.x), up = sin(view.y), level = cos(view.y);
      mat3 turn = mat3(front,0.,-left, 0.,1.,0., left,0.,front);
      mat3 tilt = mat3(1.,0.,0., 0.,level,up, 0.,-up,level);
      vec3 pos = tilt * turn * vec3(point.x, point.y - .029*point.x, point.z);
      gl_Position = vec4(pos.xy * view.z * 1.91 - vec2(0., (view.z-1.)*.51), -pos.z, 1.);
      surface = tilt * turn * normal;
      uv = coords;
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec2 uv;
    varying vec3 surface;
    uniform sampler2D bronze;
    void main(){
      vec3 face = normalize(surface);
      float tone = dot(texture2D(bronze,uv).rgb,vec3(.38,.48,.14));
      float sun = max(dot(face,normalize(vec3(-.66,.78,.53))),0.);
      float gloss = pow(max(dot(face, normalize(vec3(-.42,.53,.89))), 0.), 15.);
      float rim = pow(1.-max(0.,face.z),3.) * max(.0,dot(face,normalize(vec3(.8,.72,0.))));
      float value = pow(tone,1.28) * (.6 + .75*sun) + gloss*.19;
      vec3 metal = vec3(1.12,.78,.49) * value + vec3(.042,.014,.008);
      metal += vec3(.04,.13,.22)*smoothstep(.55,1.12,value) + vec3(.68,.39,.16)*rim;
      gl_FragColor = vec4(metal,1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return still();
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const bytes = data => Uint8Array.from(atob(data), char => char.charCodeAt(0));
  function attribute(name, data, size) {
    const slot = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bytes(data), gl.STATIC_DRAW);
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(slot);
  }
  attribute('point', positions, 3);
  attribute('coords', coordinates, 2);
  attribute('normal', normals, 3);
  const faces = bytes(indices);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  const view = gl.getUniformLocation(program, 'view');
  let yaw = -.11, pitch = 0, scale = 1, moving = !reduced.matches, visible = false;
  let start = performance.now(), last = 0, frame;

  function draw() {
    gl.uniform3f(view, yaw, pitch, scale);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, faces.length / 2, gl.UNSIGNED_SHORT, 0);
  }
  function animate(now) {
    if (!visible || !moving || canvas.hidden) return;
    if (now - last > 40) {
      yaw = -.11 + .18 * Math.sin((now - start) / 3500);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  const image = new Image();
  image.onerror = still;
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    new ResizeObserver(() => {
      canvas.width = canvas.height = Math.min(2048, Math.round(canvas.clientWidth * Math.max(1.5, devicePixelRatio)));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
      monument.classList.add('ready');
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(animate);
    }).observe(canvas);
  };
  image.src = 'data:image/webp;base64,' + texture;

  function adjust(horizontal, vertical, factor) {
    moving = false;
    yaw = Math.max(-.72, Math.min(.58, yaw + horizontal));
    pitch = Math.max(-.24, Math.min(.24, pitch + vertical));
    scale = Math.max(.78, Math.min(2.15, scale * factor));
    draw();
  }
  reset.onclick = () => {
    yaw = -.11;
    pitch = 0;
    scale = 1;
    adjust(0, 0, 1);
  };
  document.querySelector('#replay').addEventListener('click', () => {
    reset.click();
    start = performance.now();
    moving = !reduced.matches;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(animate);
  });
  const touches = new Map();
  function distance() {
    const [first, second] = touches.values();
    return Math.max(1, Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY));
  }
  canvas.onpointerdown = event => {
    canvas.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, event);
    moving = false;
  };
  canvas.onlostpointercapture = event => touches.delete(event.pointerId);
  canvas.onpointermove = event => {
    const prev = touches.get(event.pointerId);
    if (!prev) return;
    const span = touches.size === 2 && distance();
    touches.set(event.pointerId, event);
    if (span) adjust(0, 0, distance() / span);
    else adjust((event.clientX-prev.clientX)*.005, (event.clientY-prev.clientY)*.003, 1);
  };
  canvas.addEventListener('wheel', event => {
    const factor = Math.exp(-event.deltaY * .0013);
    if (scale <= 1 && factor < 1 && !monument.hasAttribute('data-open')) return;
    event.preventDefault();
    adjust(0, 0, factor);
  }, {passive:false});
  canvas.onkeydown = event => {
    const keys = {ArrowLeft:[-.08,0,1], ArrowRight:[.08,0,1], ArrowUp:[0,-.05,1], ArrowDown:[0,.05,1], '+':[0,0,1.1], '=':[0,0,1.1], '-':[0,0,.9]};
    if (event.key === 'Home') reset.click();
    else if (Object.hasOwn(keys, event.key)) adjust(...keys[event.key]);
    else return;
    event.preventDefault();
  };
}
