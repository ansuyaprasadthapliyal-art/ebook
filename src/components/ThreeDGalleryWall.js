import * as THREE from 'three';

/**
 * ThreeDGalleryWall
 * 100% Faithful Replica of the 2026 Architectural Museum Exhibition Wall (as seen in Shutabug video):
 * - Clean, bright contemporary art museum hall with concave curved plaster wall
 * - Studio museum lighting (ambient + directional key + soft contact shadows)
 * - Wall-mounted framed masterwork editions tangent along the architectural arc
 * - Smooth horizontal momentum pan / scroll with viscous damping
 * - Camera dolly zoom into selected piece for seamless transition to split PDP
 */
export class ThreeDGalleryWall {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;

    this.books = options.books || [];
    this.wallRadius = options.wallRadius ?? 16;
    this.wallHeight = options.wallHeight ?? 10;
    this.frameWidth = options.frameWidth ?? 3.4;
    this.frameHeight = options.frameHeight ?? 4.8;
    this.frameDepth = options.frameDepth ?? 0.16;
    this.mattingWidth = options.mattingWidth ?? 0.28;

    this.angularGap = options.angularGap ?? 0.32; // Radians between artworks along the curve
    this.cameraY = options.cameraY ?? 0.0;
    this.cameraZ = options.cameraZ ?? 10.8;
    this.fov = options.fov ?? 52;

    this.onCenterChange = options.onCenterChange || null;
    this.onSelectPiece = options.onSelectPiece || null;

    // Motion & Kinematics
    this.targetAngle = 0;
    this.currentAngle = 0;
    this.velocity = 0;
    this.isDragging = false;
    this.hasMoved = false;
    this.startX = 0;
    this.lastX = 0;
    this.lastTime = 0;
    this.lastCenterIndex = -1;
    this.isZoomed = false;
    this.zoomedIndex = -1;
    this.disposed = false;

    // Camera animation state
    this.isCameraAnimating = false;
    this.camAnimStart = 0;
    this.camAnimDuration = 600;
    this.camStartPos = new THREE.Vector3();
    this.camTargetPos = new THREE.Vector3();
    this.camStartLookAt = new THREE.Vector3();
    this.camTargetLookAt = new THREE.Vector3();
    this.currentLookAt = new THREE.Vector3(0, 0, 0);

    this.artworkMeshes = [];
    this.textures = {};

    this.init();
  }

  init() {
    const width = this.container.clientWidth || 1200;
    const height = this.container.clientHeight || 560;

    // 1. Scene with bright museum ambiance
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xF6F6F8);
    this.scene.fog = new THREE.FogExp2(0xF6F6F8, 0.015);

    // 2. Camera setup
    this.camera = new THREE.PerspectiveCamera(this.fov, width / height, 0.1, 100);
    this.camera.position.set(0, this.cameraY, this.cameraZ);
    this.camera.lookAt(0, 0, 0);
    this.currentLookAt.set(0, 0, 0);

    // 3. WebGL Renderer with soft studio shadows
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
    this.container.appendChild(this.renderer.domElement);

    // 4. Studio Museum Lighting
    this.setupLighting();

    // 5. Architectural Elements: Curved Plaster Wall & Gallery Floor
    this.setupArchitecture();

    // 6. Mount Framed Masterworks along Wall
    this.buildFramedArtworks();

    // 7. Interaction Listeners
    this.bindEvents();

    // 8. Start Render Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    // Initial center notify
    this.updateCenterPiece();
  }

  setupLighting() {
    // Soft overhead gallery ambient light
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.4);
    this.scene.add(ambientLight);

    // Main studio key light casting gentle soft shadows
    const keyLight = new THREE.DirectionalLight(0xFFFDF8, 1.6);
    keyLight.position.set(5, 12, 14);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 3;
    this.scene.add(keyLight);

    // Soft fill light from the left
    const fillLight = new THREE.DirectionalLight(0xEAEAF5, 0.8);
    fillLight.position.set(-8, 6, 10);
    this.scene.add(fillLight);

    // Subtle floor bounce
    const hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0xE0E0E6, 0.7);
    this.scene.add(hemiLight);
  }

  setupArchitecture() {
    // A. Concave Curved Plaster Wall Mesh
    // An open cylinder segment facing the camera
    const wallGeo = new THREE.CylinderGeometry(
      this.wallRadius,
      this.wallRadius,
      this.wallHeight,
      64,
      1,
      true, // open-ended
      Math.PI * 0.15,
      Math.PI * 0.70
    );
    // Invert normals so inside face is visible
    wallGeo.scale(-1, 1, 1);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xF8F8FA,
      roughness: 0.92,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(0, 0, -this.wallRadius + 2.0);
    wallMesh.receiveShadow = true;
    this.scene.add(wallMesh);
    this.wallMesh = wallMesh;

    // B. Gallery Floor with subtle horizon junction line
    const floorGeo = new THREE.PlaneGeometry(100, 100);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xEDEDF0,
      roughness: 0.85,
      metalness: 0.05
    });

    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -this.frameHeight / 2 - 0.75; // Sits just below the frames
    floorMesh.receiveShadow = true;
    this.scene.add(floorMesh);
    this.floorMesh = floorMesh;
  }

  buildFramedArtworks() {
    this.artGroup = new THREE.Group();
    // Center group positioned at center of wall curve
    this.artGroup.position.set(0, 0, -this.wallRadius + 2.0);
    this.scene.add(this.artGroup);

    const textureLoader = new THREE.TextureLoader();

    this.books.forEach((book, idx) => {
      const pieceGroup = new THREE.Group();
      pieceGroup.userData = { index: idx, book: book };

      // Frame outer dimensions
      const w = this.frameWidth;
      const h = this.frameHeight;
      const d = this.frameDepth;
      const mw = this.mattingWidth;

      // 1. Dark Modern Museum Frame Outer Border
      const frameGeo = new THREE.BoxGeometry(w, h, d);
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x1A1A1E,
        roughness: 0.75,
        metalness: 0.1
      });
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.castShadow = true;
      frameMesh.receiveShadow = true;
      pieceGroup.add(frameMesh);

      // 2. Crisp White Matting (Passe-partout)
      const matGeo = new THREE.PlaneGeometry(w - 0.08, h - 0.08);
      const matMat = new THREE.MeshStandardMaterial({
        color: 0xFAFAFC,
        roughness: 0.95,
        metalness: 0.0
      });
      const matMesh = new THREE.Mesh(matGeo, matMat);
      matMesh.position.z = d / 2 + 0.005;
      pieceGroup.add(matMesh);

      // 3. High-Resolution Cover Artwork
      const artW = w - mw * 2;
      const artH = h - mw * 2;
      const artGeo = new THREE.PlaneGeometry(artW, artH);

      // Fallback elegant canvas placeholder
      const canvasMat = new THREE.MeshStandardMaterial({
        color: 0xE8E8EC,
        roughness: 0.8
      });

      const artMesh = new THREE.Mesh(artGeo, canvasMat);
      artMesh.position.z = d / 2 + 0.01;
      pieceGroup.add(artMesh);
      pieceGroup.userData.artMesh = artMesh;

      // Load texture
      if (book.coverUrl) {
        textureLoader.load(
          book.coverUrl,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.generateMipmaps = true;
            artMesh.material = new THREE.MeshStandardMaterial({
              map: tex,
              roughness: 0.45,
              metalness: 0.05
            });
            artMesh.material.needsUpdate = true;
          },
          undefined,
          () => {
            console.warn(`Cover texture failed to load for: ${book.title}`);
          }
        );
      }

      // 4. Subtle Glass Glare / Sheen Plane
      const glassGeo = new THREE.PlaneGeometry(w - 0.08, h - 0.08);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0.08,
        roughness: 0.1,
        transmission: 0.9,
        ior: 1.5
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      glassMesh.position.z = d / 2 + 0.015;
      pieceGroup.add(glassMesh);

      // 5. Position along the cylindrical arc
      // Calculate angular position theta
      const count = this.books.length;
      const angle = (idx - count / 2 + 0.5) * this.angularGap;
      pieceGroup.userData.baseAngle = angle;

      // Radius slightly inside wall
      const r = this.wallRadius - 0.35;
      const x = Math.sin(angle) * r;
      const z = Math.cos(angle) * r;

      pieceGroup.position.set(x, 0, z);
      // Tangent rotation: piece faces inward toward the camera viewing position
      pieceGroup.rotation.y = angle;

      this.artGroup.add(pieceGroup);
      this.artworkMeshes.push(pieceGroup);
    });
  }

  bindEvents() {
    const el = this.container;

    // Mouse Drag & Touch Pan
    const onPointerDown = (e) => {
      if (this.isZoomed || this.isCameraAnimating) return;
      this.isDragging = true;
      this.hasMoved = false;
      this.startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      this.lastX = this.startX;
      this.lastTime = performance.now();
      this.velocity = 0;
    };

    const onPointerMove = (e) => {
      if (!this.isDragging) return;
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const deltaX = clientX - this.lastX;
      if (Math.abs(clientX - this.startX) > 4) {
        this.hasMoved = true;
      }

      const now = performance.now();
      const dt = Math.max(1, now - this.lastTime);
      this.velocity = (deltaX / dt) * 0.008;

      // Pan along angle
      this.targetAngle -= deltaX * 0.0035;
      this.clampTargetAngle();

      this.lastX = clientX;
      this.lastTime = now;
    };

    const onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;

      // Snap to closest piece if stopped
      if (!this.hasMoved) {
        // Raycast click
        this.handleClickRaycast(e);
      } else {
        this.snapToNearestPiece();
      }
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Mouse Wheel (Horizontal or Vertical)
    el.addEventListener('wheel', (e) => {
      if (this.isZoomed || this.isCameraAnimating) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      this.targetAngle += delta * 0.0022;
      this.clampTargetAngle();
      this.snapToNearestPiece();
    }, { passive: false });

    // Window Resize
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

  clampTargetAngle() {
    const count = this.books.length;
    const maxHalfArc = ((count - 1) * this.angularGap) / 2;
    this.targetAngle = THREE.MathUtils.clamp(this.targetAngle, -maxHalfArc, maxHalfArc);
  }

  snapToNearestPiece() {
    const count = this.books.length;
    const step = this.angularGap;
    const half = (count - 1) / 2;
    
    // Find closest index
    const closestIdx = Math.round(this.targetAngle / step + half);
    const clampedIdx = THREE.MathUtils.clamp(closestIdx, 0, count - 1);
    this.targetAngle = (clampedIdx - half) * step;
  }

  handleClickRaycast(e) {
    const rect = this.container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const intersects = raycaster.intersectObjects(this.artGroup.children, true);
    if (intersects.length > 0) {
      let topObj = intersects[0].object;
      while (topObj.parent && topObj.parent !== this.artGroup) {
        topObj = topObj.parent;
      }
      if (topObj && topObj.userData && typeof topObj.userData.index === 'number') {
        const clickedIdx = topObj.userData.index;
        const currentIdx = this.getCurrentCenterIndex();

        if (clickedIdx === currentIdx) {
          // Trigger Zoom / Select
          this.triggerSelectPiece(clickedIdx);
        } else {
          // Center this piece smoothly
          this.goToIndex(clickedIdx);
        }
      }
    }
  }

  getCurrentCenterIndex() {
    const count = this.books.length;
    const step = this.angularGap;
    const half = (count - 1) / 2;
    const idx = Math.round(this.currentAngle / step + half);
    return THREE.MathUtils.clamp(idx, 0, count - 1);
  }

  goToIndex(idx) {
    const count = this.books.length;
    const step = this.angularGap;
    const half = (count - 1) / 2;
    this.targetAngle = (idx - half) * step;
    this.clampTargetAngle();
  }

  next() {
    const cur = this.getCurrentCenterIndex();
    if (cur < this.books.length - 1) {
      this.goToIndex(cur + 1);
    }
  }

  prev() {
    const cur = this.getCurrentCenterIndex();
    if (cur > 0) {
      this.goToIndex(cur - 1);
    }
  }

  triggerSelectPiece(idx) {
    if (this.isZoomed || this.isCameraAnimating) return;
    this.isZoomed = true;
    this.zoomedIndex = idx;

    // Zoom camera in toward this center piece
    const targetGroup = this.artworkMeshes[idx];
    if (!targetGroup) return;

    // Target position for camera zoom: move closer to center frame
    this.camStartPos.copy(this.camera.position);
    this.camTargetPos.set(0, 0, 5.2); // Dolly closer

    this.camStartLookAt.copy(this.currentLookAt);
    this.camTargetLookAt.set(0, 0, 0);

    this.isCameraAnimating = true;
    this.camAnimStart = performance.now();
    this.camAnimDuration = 650;

    if (this.onSelectPiece) {
      this.onSelectPiece(this.books[idx], idx);
    }
  }

  zoomOut() {
    if (!this.isZoomed || this.isCameraAnimating) return;

    this.camStartPos.copy(this.camera.position);
    this.camTargetPos.set(0, this.cameraY, this.cameraZ);

    this.camStartLookAt.copy(this.currentLookAt);
    this.camTargetLookAt.set(0, 0, 0);

    this.isCameraAnimating = true;
    this.camAnimStart = performance.now();
    this.camAnimDuration = 600;

    this.isZoomed = false;
    this.zoomedIndex = -1;
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(this.animate);

    // 1. Angular momentum & damping
    if (!this.isDragging) {
      this.currentAngle += (this.targetAngle - this.currentAngle) * 0.085;
    } else {
      this.currentAngle += (this.targetAngle - this.currentAngle) * 0.25;
    }

    // 2. Rotate the art group along the cylinder center
    if (this.artGroup) {
      this.artGroup.rotation.y = this.currentAngle;
    }

    // 3. Camera Animation (Dolly-Zoom Transition)
    if (this.isCameraAnimating) {
      const now = performance.now();
      const elapsed = now - this.camAnimStart;
      const progress = Math.min(1, elapsed / this.camAnimDuration);

      // Cubic ease-out
      const ease = 1 - Math.pow(1 - progress, 3);

      this.camera.position.lerpVectors(this.camStartPos, this.camTargetPos, ease);
      this.currentLookAt.lerpVectors(this.camStartLookAt, this.camTargetLookAt, ease);
      this.camera.lookAt(this.currentLookAt);

      if (progress >= 1) {
        this.isCameraAnimating = false;
      }
    }

    // 4. Update HUD center callback
    this.updateCenterPiece();

    // 5. Render Scene
    this.renderer.render(this.scene, this.camera);
  }

  updateCenterPiece() {
    const centerIdx = this.getCurrentCenterIndex();
    if (centerIdx !== this.lastCenterIndex) {
      this.lastCenterIndex = centerIdx;
      if (this.onCenterChange && this.books[centerIdx]) {
        this.onCenterChange(this.books[centerIdx], centerIdx);
      }
    }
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
