import * as THREE from 'three';

/**
 * ThreeDCorridorEngine
 * 100% Authentic Replica of the Shutabug Architectural Rotunda Corridor:
 * - Circular gallery room with outer cylinder wall (R=12.0), inner cylinder wall (R=7.4),
 *   and ring floor (R=7.2 to 12.2).
 * - Eye-level camera walks along the circular midpoint path (R=9.7, H=1.55m) with subtle head bobbing.
 * - Camera looks forward along the curve (+0.32 rad) with pointer offset and 42° FOV.
 * - Wheel scrolling drives walk.target += 0.0009 * clamp(delta, -120, 120) with smooth frame damping.
 * - Pointer drag drives walk.target -= 0.0022 * dist with velocity inertia.
 * - Artworks mounted at R=11.97 with lamp wall glow, floor pool light, and museum placards.
 * - Two-stage interactive focus:
 *     Click once -> camera glides 2.2m directly in front of the artwork at eye level.
 *     Click again -> opens 50/50 Split PDP.
 *     Click away / ESC -> steps back smoothly to the walking corridor.
 */
export class ThreeDCorridorEngine {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;

    this.books = options.books || [];
    this.numBooks = this.books.length;

    // Callbacks
    this.onProximityChange = options.onProximityChange || null;
    this.onFocusPiece = options.onFocusPiece || null;
    this.onOpenPiece = options.onOpenPiece || null;
    this.onStepBack = options.onStepBack || null;

    // Shutabug Exact Rotunda Constants
    this.g = 2.5 / 12; // Angular spacing between artworks: ~0.20833 rad (~11.94 deg)
    this.R_outer = 12.0;
    this.R_inner = 7.4;
    this.R_walk = 9.7;
    this.R_art = 11.97;
    this.R_inner_art = 7.43;
    this.wallHeight = 3.6;
    this.cameraHeight = 1.55;
    this.cameraFov = 42;

    // Walk State
    this.walk = {
      at: -0.2,
      target: -0.2,
      moved: 0
    };

    // Camera Kinematics
    this.camPos = new THREE.Vector3(0, this.cameraHeight, this.R_walk);
    this.camLook = new THREE.Vector3(0, 1.5, this.R_walk);
    this.targetCamPos = new THREE.Vector3();
    this.targetCamLook = new THREE.Vector3();
    this.normalVector = new THREE.Vector3();
    this.artworkWorldPos = new THREE.Vector3();

    // Pointer & Drag State
    this.pointer = { x: 0, y: 0 };
    this.dragState = null;
    this.isDragging = false;

    // Two-Stage Focus State
    this.isFocused = false;
    this.focusedIndex = -1;
    this.focusedMesh = null;
    this.lastProximityIndex = -1;

    // Raycasting & Interaction
    this.raycaster = new THREE.Raycaster();
    this.mouseCoords = new THREE.Vector2();
    this.artworkMeshes = [];

    // Clock
    this.clock = new THREE.Clock();
    this.disposed = false;
    this.paused = false;
    this._rafId = null;

    this.init();
  }

  init() {
    const width = this.container.clientWidth || 1200;
    const height = this.container.clientHeight || 580;

    // 1. Scene Setup
    this.scene = new THREE.Scene();
    // Authentic Light Architectural Palette: #f0efeb background
    this.scene.background = new THREE.Color(0xF0EFEB);

    // 2. Camera Setup (FOV: 42° exact as Shutabug)
    this.camera = new THREE.PerspectiveCamera(this.cameraFov, width / height, 0.1, 60);
    this.scene.add(this.camera);

    // 3. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
    this.container.appendChild(this.renderer.domElement);

    // 4. Studio Lighting
    this.setupLighting();

    // 5. Shared Glow Materials (Lamps & Floor Pools)
    this.glowTexture = this.createRadialGlowTexture();
    this.lampMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFF1D6,
      opacity: 0.22,
      transparent: true,
      map: this.glowTexture,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending
    });
    this.poolMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFE8C2,
      opacity: 0.05,
      transparent: true,
      map: this.glowTexture,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending
    });

    // 6. Build Rotunda Architecture (Floor, Outer Wall, Inner Wall)
    this.buildRotundaArchitecture();

    // 7. Mount Artworks & Wall Placards
    this.mountArtworks();

    // 8. Event Listeners
    this.bindEvents();

    // 9. Initial Camera Alignment
    this.updateCameraInstant();

    // 10. Start Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    // Trigger initial proximity
    this.checkProximity();
  }

  setupLighting() {
    // Soft museum illumination
    const ambient = new THREE.AmbientLight(0xFFFFFF, 1.2);
    this.scene.add(ambient);

    const hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0xD3D1CB, 0.6);
    this.scene.add(hemiLight);

    const dirLight1 = new THREE.DirectionalLight(0xFFFBF0, 0.8);
    dirLight1.position.set(0, 10, 0);
    this.scene.add(dirLight1);
  }

  createRadialGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  buildRotundaArchitecture() {
    // A. Floor Ring: Radius 7.2 to 12.2, Color #D3D1CB
    const floorGeo = new THREE.RingGeometry(7.2, 12.2, 160);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xD3D1CB,
      roughness: 0.85,
      metalness: 0.05
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.name = 'rotunda_floor';
    this.scene.add(floorMesh);

    // B. Outer Wall: Cylinder Radius 12.0, Height 3.6, Color #FBFAF7
    // BackSide renders interior of cylinder facing inward
    const outerWallGeo = new THREE.CylinderGeometry(12.0, 12.0, 3.6, 160, 1, true);
    const outerWallMat = new THREE.MeshStandardMaterial({
      color: 0xFBFAF7,
      roughness: 0.94,
      metalness: 0.02,
      side: THREE.BackSide
    });
    const outerWallMesh = new THREE.Mesh(outerWallGeo, outerWallMat);
    outerWallMesh.position.y = 1.8;
    outerWallMesh.name = 'outer_wall';
    this.scene.add(outerWallMesh);

    // C. Inner Wall: Cylinder Radius 7.4, Height 3.6, Color #F4F3EF
    // FrontSide renders exterior of inner cylinder facing outward into corridor
    const innerWallGeo = new THREE.CylinderGeometry(7.4, 7.4, 3.6, 120, 1, true);
    const innerWallMat = new THREE.MeshStandardMaterial({
      color: 0xF4F3EF,
      roughness: 0.94,
      metalness: 0.02,
      side: THREE.FrontSide
    });
    const innerWallMesh = new THREE.Mesh(innerWallGeo, innerWallMat);
    innerWallMesh.position.y = 1.8;
    innerWallMesh.name = 'inner_wall';
    this.scene.add(innerWallMesh);
  }

  mountArtworks() {
    this.artworkMeshes = [];
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');

    const totalSlots = Math.max(this.numBooks, 12);

    for (let i = 0; i < totalSlots; i++) {
      const bookIndex = i % this.numBooks;
      const book = this.books[bookIndex];
      const angle = i * this.g;

      // Outer Artwork Slot Group
      const outerGroup = new THREE.Group();
      outerGroup.position.set(
        this.R_art * Math.sin(angle),
        0,
        this.R_art * Math.cos(angle)
      );
      // Face inward towards the corridor center
      outerGroup.rotation.y = angle + Math.PI;

      // 1. Lamp Glow on Wall behind artwork
      const lampGeo = new THREE.PlaneGeometry(2.5, 3.0);
      const lampMesh = new THREE.Mesh(lampGeo, this.lampMaterial);
      lampMesh.position.set(0, 1.8, 0.01);
      outerGroup.add(lampMesh);

      // 2. Pool Glow on Floor below artwork
      const poolGeo = new THREE.PlaneGeometry(2.6, 2.0);
      const poolMesh = new THREE.Mesh(poolGeo, this.poolMaterial);
      poolMesh.position.set(0, 0.02, 1.1);
      poolMesh.rotation.x = -Math.PI / 2;
      outerGroup.add(poolMesh);

      // 3. Framed Painting Mesh
      const ratio = 0.72; // Standard book / print aspect ratio (e.g. 50x70cm)
      const frameHeight = 1.45;
      const frameWidth = frameHeight * ratio;

      // Texture loader with fallback procedural cover
      const coverTexture = this.loadCoverTexture(texLoader, book);
      const artworkMat = new THREE.MeshBasicMaterial({
        map: coverTexture,
        transparent: true,
        toneMapped: false
      });

      const artworkGeo = new THREE.PlaneGeometry(frameWidth, frameHeight);
      const artworkMesh = new THREE.Mesh(artworkGeo, artworkMat);
      artworkMesh.position.set(0, 1.6, 0.03);
      artworkMesh.userData = {
        isArtwork: true,
        index: bookIndex,
        slotIndex: i,
        book: book,
        group: outerGroup,
        width: frameWidth,
        height: frameHeight
      };
      outerGroup.add(artworkMesh);
      this.artworkMeshes.push(artworkMesh);

      // Frame Border (Elegant thin dark edge around painting)
      const borderGeo = new THREE.PlaneGeometry(frameWidth + 0.06, frameHeight + 0.06);
      const borderMat = new THREE.MeshBasicMaterial({ color: 0x1A1A1A });
      const borderMesh = new THREE.Mesh(borderGeo, borderMat);
      borderMesh.position.set(0, 1.6, 0.02);
      outerGroup.add(borderMesh);

      // 4. Museum Placard / Label
      const placardTex = this.createPlacardTexture(
        book.author,
        book.title,
        book.category || 'BESTSELLER'
      );
      const labelW = 0.50;
      const labelH = 0.25;
      const placardGeo = new THREE.PlaneGeometry(labelW, labelH);
      const placardMat = new THREE.MeshBasicMaterial({
        map: placardTex,
        transparent: true,
        toneMapped: false
      });
      const placardMesh = new THREE.Mesh(placardGeo, placardMat);
      placardMesh.position.set(
        -frameWidth / 2 + 0.25,
        1.6 - frameHeight / 2 - 0.10 - labelH / 2,
        0.03
      );
      outerGroup.add(placardMesh);

      this.scene.add(outerGroup);

      // Inner Wall Artwork (Opposite wall in corridor)
      const innerGroup = new THREE.Group();
      const innerAngle = angle + 0.04;
      innerGroup.position.set(
        this.R_inner_art * Math.sin(innerAngle),
        0,
        this.R_inner_art * Math.cos(innerAngle)
      );
      // Face outward into corridor towards the viewer
      innerGroup.rotation.y = innerAngle;

      const innerLampGeo = new THREE.PlaneGeometry(2.3, 2.8);
      const innerLampMesh = new THREE.Mesh(innerLampGeo, this.lampMaterial);
      innerLampMesh.position.set(0, 1.8, 0.01);
      innerGroup.add(innerLampMesh);

      const innerArtMat = new THREE.MeshBasicMaterial({
        map: coverTexture,
        transparent: true,
        toneMapped: false,
        color: 0xDDDDDD
      });
      const innerArtGeo = new THREE.PlaneGeometry(frameWidth * 0.85, frameHeight * 0.85);
      const innerArtMesh = new THREE.Mesh(innerArtGeo, innerArtMat);
      innerArtMesh.position.set(0, 1.6, 0.03);
      innerGroup.add(innerArtMesh);

      this.scene.add(innerGroup);
    }
  }

  loadCoverTexture(loader, book) {
    if (book.coverUrl) {
      const tex = loader.load(
        book.coverUrl,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.generateMipmaps = true;
          t.needsUpdate = true;
        },
        undefined,
        () => {
          return this.createProceduralCover(book);
        }
      );
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    return this.createProceduralCover(book);
  }

  createProceduralCover(book) {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 600, 840);
    grad.addColorStop(0, '#1E232E');
    grad.addColorStop(0.5, '#12151B');
    grad.addColorStop(1, '#0A0C10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 840);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, 540, 780);
    ctx.lineWidth = 1;
    ctx.strokeRect(38, 38, 524, 764);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '500 20px "Cinzel", "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((book.category || 'MASTERWORK').toUpperCase(), 300, 120);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 42px "Cinzel", "Playfair Display", Georgia, serif';
    const words = (book.title || 'Masterwork').split(' ');
    let line = '';
    let y = 320;
    for (let w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 460 && line) {
        ctx.fillText(line, 300, y);
        y += 50;
        line = w;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 300, y);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = 'italic 26px "Playfair Display", Georgia, serif';
    ctx.fillText(book.author || 'Liréa Editions', 300, y + 80);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createPlacardTexture(artist, title, series) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#F7F6F2';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#1A1A1A';
    ctx.textBaseline = 'top';

    const truncate = (text, maxWidth) => {
      let t = text;
      while (t.length > 1 && ctx.measureText(t).width > maxWidth) {
        t = t.slice(0, -1);
      }
      return t === text ? t : `${t.trimEnd()}…`;
    };

    ctx.font = '600 48px "Playfair Display", Georgia, serif';
    if (artist) ctx.fillText(truncate(artist, 452), 30, 30);

    ctx.font = 'italic 400 44px "Playfair Display", Georgia, serif';
    ctx.fillText(truncate(title || '', 452), 30, 96);

    ctx.font = '500 24px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.globalAlpha = 0.6;
    ctx.fillText(truncate((series || '').toUpperCase(), 452), 30, 196);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  bindEvents() {
    const el = this.renderer.domElement;

    // 1. Mouse Wheel Scroll (Exact Shutabug delta handler)
    this.onWheel = (e) => {
      e.preventDefault();
      if (this.isFocused) {
        this.stepBack();
      }
      const delta = e.deltaMode === 1 ? (e.deltaY + e.deltaX) * 16 : (e.deltaY + e.deltaX);
      this.walk.target += 0.0009 * Math.max(-120, Math.min(120, delta));
      this.walk.moved = performance.now();
    };
    el.addEventListener('wheel', this.onWheel, { passive: false });

    // 2. Pointer Drag & Move
    this.onPointerDown = (e) => {
      this.dragState = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        v: 0
      };
      this.isDragging = false;
    };

    this.onPointerMove = (e) => {
      const rect = el.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (!this.dragState || this.dragState.id !== e.pointerId) return;

      const dx = e.clientX - this.dragState.x;
      const dy = e.clientY - this.dragState.y;
      const dist = Math.abs(dx) >= Math.abs(dy) ? dx : dy;

      if (Math.abs(dist) > 3) {
        this.isDragging = true;
        if (this.isFocused) {
          this.stepBack();
        }
      }

      this.walk.target -= 0.0022 * dist;
      if (Math.abs(dist) > 3) {
        this.walk.moved = performance.now();
      }

      const dt = Math.max(1, e.timeStamp - this.dragState.t);
      this.dragState.v = 0.6 * this.dragState.v + (dist / dt) * 0.4;
      this.dragState.t = e.timeStamp;
      this.dragState.x = e.clientX;
      this.dragState.y = e.clientY;
    };

    this.onPointerUp = (e) => {
      if (this.dragState && this.dragState.id === e.pointerId) {
        if (this.isDragging && !(e.timeStamp - this.dragState.t > 80)) {
          this.walk.target -= 220 * Math.max(-3, Math.min(3, this.dragState.v)) * 0.0022;
          this.walk.moved = performance.now();
        }
        this.dragState = null;
      }
    };

    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointercancel', () => { this.dragState = null; });

    // 3. Click Handler for Two-Stage Focus & Open PDP
    this.onClick = (e) => {
      if (this.isDragging) return;

      const rect = el.getBoundingClientRect();
      this.mouseCoords.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseCoords.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      this.raycaster.setFromCamera(this.mouseCoords, this.camera);
      const hits = this.raycaster.intersectObjects(this.artworkMeshes, false);

      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const bookIdx = hitMesh.userData.index;
        const book = hitMesh.userData.book;

        if (this.isFocused && this.focusedIndex === bookIdx) {
          // STAGE 2: Click while already focused -> Open 50/50 Split PDP!
          if (this.onOpenPiece) {
            this.onOpenPiece(book, bookIdx);
          }
        } else {
          // STAGE 1: Focus on artwork directly in front
          this.focusOnArtwork(hitMesh);
        }
      } else {
        if (this.isFocused) {
          this.stepBack();
        }
      }
    };
    el.addEventListener('click', this.onClick);

    // 4. Keyboard Navigation (Arrow Keys & ESC)
    this.onKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (this.isFocused) this.stepBack();
        this.walk.target += 2 * this.g;
        this.walk.moved = performance.now();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (this.isFocused) this.stepBack();
        this.walk.target -= 2 * this.g;
        this.walk.moved = performance.now();
      } else if (e.key === 'Escape') {
        if (this.isFocused) {
          this.stepBack();
        }
      } else if (e.key === 'Enter') {
        const nearestIdx = this.getNearestArtworkIndex();
        if (nearestIdx >= 0) {
          const nearestMesh = this.artworkMeshes[nearestIdx];
          if (this.isFocused) {
            if (this.onOpenPiece) {
              this.onOpenPiece(nearestMesh.userData.book, nearestMesh.userData.index);
            }
          } else {
            this.focusOnArtwork(nearestMesh);
          }
        }
      }
    };
    window.addEventListener('keydown', this.onKeyDown);

    // 5. Window Resize
    this.onResize = () => {
      if (!this.container || this.disposed) return;
      const w = this.container.clientWidth || 1200;
      const h = this.container.clientHeight || 580;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this.onResize);
  }

  updateCameraInstant() {
    const a = this.walk.at;
    this.camPos.set(
      this.R_walk * Math.sin(a),
      this.cameraHeight,
      this.R_walk * Math.cos(a)
    );
    const c = a + 0.32;
    this.camLook.set(
      this.R_walk * Math.sin(c),
      1.5,
      this.R_walk * Math.cos(c)
    );
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  focusOnArtwork(mesh) {
    this.isFocused = true;
    this.focusedMesh = mesh;
    this.focusedIndex = mesh.userData.index;

    if (this.onFocusPiece) {
      this.onFocusPiece(mesh.userData.book, this.focusedIndex);
    }
  }

  focusOnPiece(idx) {
    if (idx < 0 || idx >= this.artworkMeshes.length) return;
    this.focusOnArtwork(this.artworkMeshes[idx]);
  }

  stepBack() {
    this.isFocused = false;
    this.focusedMesh = null;
    this.focusedIndex = -1;

    if (this.onStepBack) {
      this.onStepBack();
    }
    this.checkProximity();
  }

  prev() {
    if (this.isFocused) this.stepBack();
    this.walk.target -= 2 * this.g;
    this.walk.moved = performance.now();
  }

  next() {
    if (this.isFocused) this.stepBack();
    this.walk.target += 2 * this.g;
    this.walk.moved = performance.now();
  }

  getNearestArtworkIndex() {
    const a = this.walk.at;
    const nearestSlot = Math.round(a / this.g);
    const numSlots = this.artworkMeshes.length;
    if (numSlots === 0) return -1;
    const slotMod = ((nearestSlot % numSlots) + numSlots) % numSlots;
    return slotMod;
  }

  checkProximity() {
    const nearestSlot = this.getNearestArtworkIndex();
    if (nearestSlot >= 0 && nearestSlot < this.artworkMeshes.length) {
      const mesh = this.artworkMeshes[nearestSlot];
      if (this.lastProximityIndex !== mesh.userData.index) {
        this.lastProximityIndex = mesh.userData.index;
        if (this.onProximityChange) {
          this.onProximityChange(mesh.userData.book, mesh.userData.index, this.isFocused);
        }
      }
    }
  }

  pause() {
    this.paused = true;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  resume() {
    if (this.disposed) return;
    const wasPaused = this.paused;
    this.paused = false;
    if (typeof this.onResize === 'function') this.onResize();
    if (wasPaused || !this._rafId) {
      this.clock.getDelta();
      this._rafId = requestAnimationFrame(this.animate);
    }
  }

  animate() {
    if (this.disposed || this.paused) {
      this._rafId = null;
      return;
    }
    this._rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 1 / 30);
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Damped Walk Kinematics towards walk.target (Shutabug exact)
    this.walk.at += (this.walk.target - this.walk.at) * Math.min(1, 2.4 * delta);
    const a = this.walk.at;

    // 2. Normal Walking Corridor Position & LookAt
    const bob = 0.012 * Math.sin(1.4 * elapsedTime);
    this.camPos.set(
      this.R_walk * Math.sin(a),
      this.cameraHeight + bob,
      this.R_walk * Math.cos(a)
    );

    // Look ahead along curve by +0.32 rad with pointer mouse influence
    const c = a + 0.32 + 0.25 * this.pointer.x;
    this.camLook.set(
      this.R_walk * Math.sin(c),
      1.5 + 0.25 * this.pointer.y,
      this.R_walk * Math.cos(c)
    );

    // 3. Compute Target Camera Pos & LookAt
    if (this.isFocused && this.focusedMesh) {
      // Stand 2.2m directly in front of the focused artwork at eye level
      this.focusedMesh.getWorldPosition(this.artworkWorldPos);
      this.focusedMesh.getWorldDirection(this.normalVector);

      this.targetCamPos.copy(this.artworkWorldPos).addScaledVector(this.normalVector, 2.2);
      this.targetCamLook.copy(this.artworkWorldPos);
      this.targetCamLook.y -= 0.15;
    } else {
      this.targetCamPos.copy(this.camPos);
      this.targetCamLook.copy(this.camLook);
    }

    // 4. Smooth Camera Lerp
    const lerpSpeed = Math.min(1, delta * (this.isFocused ? 3.6 : 3.0));
    this.camera.position.lerp(this.targetCamPos, lerpSpeed);

    if (!this.smoothedLookAt) {
      this.smoothedLookAt = this.targetCamLook.clone();
    } else {
      this.smoothedLookAt.lerp(this.targetCamLook, lerpSpeed);
    }
    this.camera.lookAt(this.smoothedLookAt);

    // 5. Update Proximity HUD
    if (!this.isFocused) {
      this.checkProximity();
    }

    // 6. Render Frame
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.disposed = true;
    const el = this.renderer?.domElement;
    if (el) {
      el.removeEventListener('wheel', this.onWheel);
      el.removeEventListener('pointerdown', this.onPointerDown);
      el.removeEventListener('click', this.onClick);
    }
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('resize', this.onResize);

    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
