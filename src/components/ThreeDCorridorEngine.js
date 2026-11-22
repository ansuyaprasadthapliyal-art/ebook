import * as THREE from 'three';

/**
 * ThreeDCorridorEngine
 * 100% Faithful Replica of the 2026 Architectural Corridor Walk (Shutabug Video):
 * - Viewer walks down a continuous curved gallery corridor on mouse scroll
 * - Artworks mounted along the curved plaster wall with museum wall placards below
 * - "YOU ARE WALKING PAST [COLLECTION]" dynamic floor tracking
 * - Interactive States:
 *     Walking: "SCROLL OR DRAG TO WALK AROUND • CLICK A PAINTING TO LOOK CLOSER"
 *     Focused: "CLICK THE PAINTING TO OPEN IT • ESC OR CLICK AWAY TO STEP BACK"
 * - Two-stage inspection: Click to frame closer -> Click to open 50/50 Split PDP
 */
export class ThreeDCorridorEngine {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;

    this.books = options.books || [];
    this.numBooks = this.books.length;

    // Corridor Dimensions
    this.corridorRadiusX = options.corridorRadiusX ?? 24;
    this.corridorRadiusZ = options.corridorRadiusZ ?? 16;
    this.wallHeight = options.wallHeight ?? 9.5;
    this.wallOffset = options.wallOffset ?? 5.5; // Wall distance from camera path

    this.frameWidth = options.frameWidth ?? 3.2;
    this.frameHeight = options.frameHeight ?? 4.5;
    this.frameDepth = options.frameDepth ?? 0.14;
    this.mattingWidth = options.mattingWidth ?? 0.24;

    this.fov = options.fov ?? 54;
    this.cameraHeight = options.cameraHeight ?? 0.0;

    this.onProximityChange = options.onProximityChange || null;
    this.onFocusPiece = options.onFocusPiece || null;
    this.onOpenPiece = options.onOpenPiece || null;
    this.onStepBack = options.onStepBack || null;

    // Spline & Motion State
    this.targetProgress = 0.0;
    this.currentProgress = 0.0;
    this.velocity = 0;
    this.isDragging = false;
    this.hasDragged = false;
    this.startX = 0;
    this.startY = 0;
    this.lastX = 0;
    this.lastY = 0;

    // Two-Stage Focus State
    // false = Walking along corridor
    // true = Camera focused directly in front of an artwork
    this.isFocused = false;
    this.focusedIndex = -1;
    this.lastProximityIndex = -1;

    // Animation & Kinematics
    this.isCameraAnimating = false;
    this.animStartTime = 0;
    this.animDuration = 700;
    this.animStartPos = new THREE.Vector3();
    this.animTargetPos = new THREE.Vector3();
    this.animStartLookAt = new THREE.Vector3();
    this.animTargetLookAt = new THREE.Vector3();
    this.currentLookAt = new THREE.Vector3();

    this.disposed = false;
    this.artworkMeshes = [];

    this.init();
  }

  init() {
    const width = this.container.clientWidth || 1200;
    const height = this.container.clientHeight || 580;

    // 1. Scene & Studio Lighting
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xF6F6F8);
    this.scene.fog = new THREE.FogExp2(0xF6F6F8, 0.016);

    // 2. Camera Setup
    this.camera = new THREE.PerspectiveCamera(this.fov, width / height, 0.1, 150);
    this.scene.add(this.camera);

    // 3. WebGL Renderer with Soft Shadow Mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
    this.container.appendChild(this.renderer.domElement);

    // 4. Lighting Rig
    this.setupLighting();

    // 5. Build Spline Tracks
    this.buildSplineTracks();

    // 6. Build Curved Corridor Wall & Architectural Floor
    this.buildCorridorArchitecture();

    // 7. Mount Framed Masterworks & Wall Placards along Corridor Wall
    this.mountCorridorArtworks();

    // 8. Position Camera at Initial Progress
    this.updateCameraToSpline(this.currentProgress);

    // 9. Input & Interaction Listeners (Mouse Scroll, Touch, Drag, Click)
    this.bindEvents();

    // 10. Start Render Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    // Initial proximity notify
    this.checkProximity();
  }

  setupLighting() {
    // Ambient soft studio illumination
    const ambient = new THREE.AmbientLight(0xFFFFFF, 1.45);
    this.scene.add(ambient);

    // Main overhead key light
    const keyLight = new THREE.DirectionalLight(0xFFFDF8, 1.6);
    keyLight.position.set(10, 20, 15);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 60;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 2.5;
    this.scene.add(keyLight);

    // Secondary fill light
    const fillLight = new THREE.DirectionalLight(0xEEEEF8, 0.75);
    fillLight.position.set(-15, 12, -10);
    this.scene.add(fillLight);

    // Soft architectural hemisphere floor bounce
    const hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0xE0E0E6, 0.7);
    this.scene.add(hemiLight);
  }

  buildSplineTracks() {
    // A. Camera Path Spline: An elegant S-curved elliptical corridor track
    // Points define the walking trajectory through the architectural gallery
    const rx = this.corridorRadiusX;
    const rz = this.corridorRadiusZ;

    const camPoints = [
      new THREE.Vector3(0, this.cameraHeight, -rz),
      new THREE.Vector3(rx * 0.65, this.cameraHeight, -rz * 0.75),
      new THREE.Vector3(rx, this.cameraHeight, 0),
      new THREE.Vector3(rx * 0.75, this.cameraHeight, rz * 0.75),
      new THREE.Vector3(0, this.cameraHeight, rz),
      new THREE.Vector3(-rx * 0.75, this.cameraHeight, rz * 0.75),
      new THREE.Vector3(-rx, this.cameraHeight, 0),
      new THREE.Vector3(-rx * 0.65, this.cameraHeight, -rz * 0.75)
    ];

    this.cameraSpline = new THREE.CatmullRomCurve3(camPoints, true, 'centripetal');

    // B. Wall Path Spline: Offset outward to form the continuous curved wall
    const wallPoints = [];
    const numSamples = 64;
    for (let i = 0; i < numSamples; i++) {
      const u = i / numSamples;
      const pt = this.cameraSpline.getPointAt(u);
      const tangent = this.cameraSpline.getTangentAt(u);
      // Normal vector pointing outward to the right of travel direction
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      const wallPt = pt.clone().add(normal.multiplyScalar(this.wallOffset));
      wallPoints.push(wallPt);
    }
    this.wallSpline = new THREE.CatmullRomCurve3(wallPoints, true, 'centripetal');
  }

  buildCorridorArchitecture() {
    // 1. Continuous Curved Plaster Wall Mesh
    // Extrude a vertical ribbon wall along the wall spline
    const wallPts = this.wallSpline.getPoints(120);
    const wallGeo = new THREE.BufferGeometry();
    const positions = [];
    const normals = [];
    const uvs = [];

    const hTop = this.wallHeight / 2;
    const hBottom = -this.wallHeight / 2;

    for (let i = 0; i < wallPts.length; i++) {
      const p1 = wallPts[i];
      const p2 = wallPts[(i + 1) % wallPts.length];

      // Two triangles forming a wall quad between p1 and p2
      // v1: p1 top, v2: p1 bottom, v3: p2 bottom
      // v4: p1 top, v5: p2 bottom, v6: p2 top
      const quad = [
        p1.x, hTop, p1.z,
        p1.x, hBottom, p1.z,
        p2.x, hBottom, p2.z,

        p1.x, hTop, p1.z,
        p2.x, hBottom, p2.z,
        p2.x, hTop, p2.z
      ];

      positions.push(...quad);

      // Inward-facing normal
      const u = i / wallPts.length;
      const tan = this.wallSpline.getTangentAt(u);
      const norm = new THREE.Vector3(tan.z, 0, -tan.x).normalize();

      for (let k = 0; k < 6; k++) {
        normals.push(norm.x, norm.y, norm.z);
        uvs.push((i / wallPts.length) * 8, k % 2 === 0 ? 1 : 0);
      }
    }

    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    wallGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    wallGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xF8F8FA,
      roughness: 0.90,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.receiveShadow = true;
    this.scene.add(wallMesh);
    this.wallMesh = wallMesh;

    // 2. Architectural Floor Plane with Soft Horizon Boundary
    const floorGeo = new THREE.PlaneGeometry(160, 160);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xEDEDF0,
      roughness: 0.88,
      metalness: 0.04
    });

    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -this.frameHeight / 2 - 1.1; // Sits below artwork bases
    floorMesh.receiveShadow = true;
    this.scene.add(floorMesh);
    this.floorMesh = floorMesh;
  }

  mountCorridorArtworks() {
    this.artworkGroup = new THREE.Group();
    this.scene.add(this.artworkGroup);

    const textureLoader = new THREE.TextureLoader();

    this.books.forEach((book, idx) => {
      // Calculate spline progress u for this artwork
      const u = idx / this.numBooks;

      // Position on wall spline
      const wallPt = this.wallSpline.getPointAt(u);
      const tangent = this.wallSpline.getTangentAt(u);

      // Normal facing inward away from wall (into corridor)
      const normal = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();

      // Artwork mount position slightly proud of wall surface
      const mountPt = wallPt.clone().add(normal.clone().multiplyScalar(0.08));

      const pieceGroup = new THREE.Group();
      pieceGroup.userData = {
        index: idx,
        book: book,
        u: u,
        mountPt: mountPt,
        normal: normal,
        tangent: tangent
      };

      pieceGroup.position.copy(mountPt);

      // Align rotation: piece faces inward along the normal vector
      const rotY = Math.atan2(normal.x, normal.z);
      pieceGroup.rotation.y = rotY;

      // A. Frame Outer Border
      const w = this.frameWidth;
      const h = this.frameHeight;
      const d = this.frameDepth;
      const mw = this.mattingWidth;

      const frameGeo = new THREE.BoxGeometry(w, h, d);
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x18181C,
        roughness: 0.75,
        metalness: 0.1
      });
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.castShadow = true;
      frameMesh.receiveShadow = true;
      pieceGroup.add(frameMesh);

      // B. Museum Matting (Passe-partout)
      const matGeo = new THREE.PlaneGeometry(w - 0.08, h - 0.08);
      const matMat = new THREE.MeshStandardMaterial({
        color: 0xFAFAFC,
        roughness: 0.95,
        metalness: 0.0
      });
      const matMesh = new THREE.Mesh(matGeo, matMat);
      matMesh.position.z = d / 2 + 0.005;
      pieceGroup.add(matMesh);

      // C. High-Res Cover Artwork
      const artW = w - mw * 2;
      const artH = h - mw * 2;
      const artGeo = new THREE.PlaneGeometry(artW, artH);
      const canvasMat = new THREE.MeshStandardMaterial({
        color: 0xEAEAEA,
        roughness: 0.8
      });
      const artMesh = new THREE.Mesh(artGeo, canvasMat);
      artMesh.position.z = d / 2 + 0.01;
      pieceGroup.add(artMesh);
      pieceGroup.userData.artMesh = artMesh;

      if (book.coverUrl) {
        textureLoader.load(book.coverUrl, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.generateMipmaps = true;
          artMesh.material = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.45,
            metalness: 0.05
          });
          artMesh.material.needsUpdate = true;
        });
      }

      // D. Subtle Glass Sheen
      const glassGeo = new THREE.PlaneGeometry(w - 0.08, h - 0.08);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0.07,
        roughness: 0.1,
        transmission: 0.9
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      glassMesh.position.z = d / 2 + 0.015;
      pieceGroup.add(glassMesh);

      // E. Miniature Museum Wall Placard directly underneath on the wall (as in video frame 05.0s)
      const placardCanvas = document.createElement('canvas');
      placardCanvas.width = 512;
      placardCanvas.height = 256;
      const ctx = placardCanvas.getContext('2d');
      ctx.fillStyle = 'rgba(255, 255, 255, 0.0)';
      ctx.fillRect(0, 0, 512, 256);

      // Author / Artist
      ctx.fillStyle = '#27272A';
      ctx.font = '600 28px -apple-system, sans-serif';
      ctx.fillText(book.author, 20, 60);

      // Title
      ctx.fillStyle = '#71717A';
      ctx.font = '400 24px -apple-system, sans-serif';
      ctx.fillText(book.title.length > 28 ? book.title.substring(0, 26) + '...' : book.title, 20, 105);

      // Collection
      ctx.fillStyle = '#A1A1AA';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText((book.category || 'CANONICAL MASTERWORK').toUpperCase(), 20, 145);

      const placardTex = new THREE.CanvasTexture(placardCanvas);
      placardTex.minFilter = THREE.LinearFilter;
      const placardGeo = new THREE.PlaneGeometry(1.8, 0.9);
      const placardMat = new THREE.MeshBasicMaterial({
        map: placardTex,
        transparent: true,
        opacity: 0.85
      });
      const placardMesh = new THREE.Mesh(placardGeo, placardMat);
      placardMesh.position.set(0, -h / 2 - 0.65, d / 2 + 0.005);
      pieceGroup.add(placardMesh);

      this.artworkGroup.add(pieceGroup);
      this.artworkMeshes.push(pieceGroup);
    });
  }

  updateCameraToSpline(progress) {
    if (this.isFocused || this.isCameraAnimating) return;

    // Wrap progress 0.0 to 1.0
    const u = ((progress % 1.0) + 1.0) % 1.0;

    // Camera position on corridor spline
    const pos = this.cameraSpline.getPointAt(u);
    this.camera.position.set(pos.x, this.cameraHeight, pos.z);

    // Look-ahead vector along the curve
    const lookAheadU = ((u + 0.045) % 1.0 + 1.0) % 1.0;
    const lookAheadPt = this.cameraSpline.getPointAt(lookAheadU);

    // Subtle tangent angle inward toward the wall to frame artworks naturally
    const tangent = this.cameraSpline.getTangentAt(u);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const targetLookAt = lookAheadPt.clone().add(normal.multiplyScalar(this.wallOffset * 0.35));

    this.currentLookAt.copy(targetLookAt);
    this.camera.lookAt(this.currentLookAt);
  }

  bindEvents() {
    const el = this.container;

    // 1. Mouse Scroll (Mouse Wheel Drives Walking Forward/Backward)
    const onWheel = (e) => {
      e.preventDefault();
      if (this.isFocused) {
        // Step back if user scrolls away while focused
        this.stepBack();
        return;
      }
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      // Scroll down = walk forward
      this.targetProgress += delta * 0.00032;
    };
    el.addEventListener('wheel', onWheel, { passive: false });

    // 2. Drag & Touch Pan
    const onPointerDown = (e) => {
      this.isDragging = true;
      this.hasDragged = false;
      this.startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      this.startY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      this.lastX = this.startX;
      this.lastY = this.startY;
      this.velocity = 0;
    };

    const onPointerMove = (e) => {
      if (!this.isDragging) return;
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

      const dx = clientX - this.lastX;
      const dy = clientY - this.lastY;

      if (Math.abs(clientX - this.startX) > 4 || Math.abs(clientY - this.startY) > 4) {
        this.hasDragged = true;
      }

      if (!this.isFocused) {
        // Vertical or horizontal drag drives corridor walk
        const dominantDelta = Math.abs(dy) > Math.abs(dx) ? -dy : dx;
        this.targetProgress += dominantDelta * 0.00065;
      }

      this.lastX = clientX;
      this.lastY = clientY;
    };

    const onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;

      if (!this.hasDragged) {
        // Click raycast
        this.handleClickRaycast(e);
      }
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 3. ESC key to step back
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isFocused) {
        this.stepBack();
      }
    });

    // 4. Resize Observer
    this.resizeObserver = new ResizeObserver(() => {
      if (this.disposed) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (w <= 0 || h <= 0) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
    this.resizeObserver.observe(this.container);
  }

  handleClickRaycast(e) {
    const rect = this.container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const intersects = raycaster.intersectObjects(this.artworkGroup.children, true);
    if (intersects.length > 0) {
      let topObj = intersects[0].object;
      while (topObj.parent && topObj.parent !== this.artworkGroup) {
        topObj = topObj.parent;
      }

      if (topObj && topObj.userData && typeof topObj.userData.index === 'number') {
        const clickedIdx = topObj.userData.index;

        if (this.isFocused && this.focusedIndex === clickedIdx) {
          // Stage 2: Second click on focused artwork opens 50/50 Split PDP!
          if (this.onOpenPiece) {
            this.onOpenPiece(this.books[clickedIdx], clickedIdx);
          }
        } else {
          // Stage 1: Focus smoothly directly in front of this artwork!
          this.focusOnPiece(clickedIdx);
        }
      }
    } else {
      // Clicked away into empty corridor space
      if (this.isFocused) {
        this.stepBack();
      }
    }
  }

  focusOnPiece(idx) {
    if (this.isCameraAnimating) return;
    const piece = this.artworkMeshes[idx];
    if (!piece) return;

    this.isFocused = true;
    this.focusedIndex = idx;

    // Calculate camera target directly in front of the artwork
    const normal = piece.userData.normal;
    const mountPt = piece.userData.mountPt;

    // Camera stands 5.2 units in front along the normal, eye-level with frame
    const targetPos = mountPt.clone().add(normal.clone().multiplyScalar(5.2));
    const targetLookAt = mountPt.clone();

    this.animStartPos.copy(this.camera.position);
    this.animTargetPos.copy(targetPos);

    this.animStartLookAt.copy(this.currentLookAt);
    this.animTargetLookAt.copy(targetLookAt);

    this.isCameraAnimating = true;
    this.animStartTime = performance.now();
    this.animDuration = 700;

    if (this.onFocusPiece) {
      this.onFocusPiece(this.books[idx], idx);
    }
  }

  stepBack() {
    if (!this.isFocused || this.isCameraAnimating) return;

    this.isFocused = false;
    const piece = this.artworkMeshes[this.focusedIndex];
    if (piece) {
      this.targetProgress = piece.userData.u;
      this.currentProgress = piece.userData.u;
    }
    this.focusedIndex = -1;

    // Calculate normal corridor camera position at current progress
    const u = ((this.currentProgress % 1.0) + 1.0) % 1.0;
    const camPos = this.cameraSpline.getPointAt(u);
    const lookAheadPt = this.cameraSpline.getPointAt((u + 0.045) % 1.0);
    const tangent = this.cameraSpline.getTangentAt(u);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const targetLookAt = lookAheadPt.clone().add(normal.multiplyScalar(this.wallOffset * 0.35));

    this.animStartPos.copy(this.camera.position);
    this.animTargetPos.set(camPos.x, this.cameraHeight, camPos.z);

    this.animStartLookAt.copy(this.currentLookAt);
    this.animTargetLookAt.copy(targetLookAt);

    this.isCameraAnimating = true;
    this.animStartTime = performance.now();
    this.animDuration = 600;

    if (this.onStepBack) {
      this.onStepBack();
    }
  }

  next() {
    if (this.isFocused) {
      const nextIdx = (this.focusedIndex + 1) % this.numBooks;
      this.focusOnPiece(nextIdx);
    } else {
      const nearestIdx = this.getNearestArtworkIndex();
      const nextIdx = (nearestIdx + 1) % this.numBooks;
      this.targetProgress = nextIdx / this.numBooks;
    }
  }

  prev() {
    if (this.isFocused) {
      const prevIdx = (this.focusedIndex - 1 + this.numBooks) % this.numBooks;
      this.focusOnPiece(prevIdx);
    } else {
      const nearestIdx = this.getNearestArtworkIndex();
      const prevIdx = (nearestIdx - 1 + this.numBooks) % this.numBooks;
      this.targetProgress = prevIdx / this.numBooks;
    }
  }

  getNearestArtworkIndex() {
    const u = ((this.currentProgress % 1.0) + 1.0) % 1.0;
    let nearestIdx = 0;
    let minDist = 1000;

    this.artworkMeshes.forEach((mesh, idx) => {
      let d = Math.abs(mesh.userData.u - u);
      if (d > 0.5) d = 1.0 - d;
      if (d < minDist) {
        minDist = d;
        nearestIdx = idx;
      }
    });

    return nearestIdx;
  }

  checkProximity() {
    const nearestIdx = this.isFocused ? this.focusedIndex : this.getNearestArtworkIndex();
    if (nearestIdx !== this.lastProximityIndex) {
      this.lastProximityIndex = nearestIdx;
      if (this.onProximityChange && this.books[nearestIdx]) {
        this.onProximityChange(this.books[nearestIdx], nearestIdx, this.isFocused);
      }
    }
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(this.animate);

    // 1. Momentum walking interpolation along corridor spline
    if (!this.isFocused && !this.isCameraAnimating) {
      this.currentProgress += (this.targetProgress - this.currentProgress) * 0.085;
      this.updateCameraToSpline(this.currentProgress);
      this.checkProximity();
    }

    // 2. Camera Dolly Animation (Focus / Step Back)
    if (this.isCameraAnimating) {
      const now = performance.now();
      const elapsed = now - this.animStartTime;
      const progress = Math.min(1, elapsed / this.animDuration);

      // Silky cubic ease-out
      const ease = 1 - Math.pow(1 - progress, 3);

      this.camera.position.lerpVectors(this.animStartPos, this.animTargetPos, ease);
      this.currentLookAt.lerpVectors(this.animStartLookAt, this.animTargetLookAt, ease);
      this.camera.lookAt(this.currentLookAt);

      if (progress >= 1) {
        this.isCameraAnimating = false;
        this.checkProximity();
      }
    }

    // 3. Render Scene
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
