import * as THREE from 'three';

/**
 * ThreeDBookCarousel — 100% Faithful Replica of Framer 3D Book Carousel Component (by Ameva)
 * 
 * Features:
 * - Exact physical book dimensions (width: 4, height: 6, thickness: 0.4)
 * - Exact continuous UV wrap texture mapping across book faces
 * - Procedural radial gradient contact drop shadows underneath each book
 * - Cylindrical arc curve layout with baseRotation = 59 deg & gap = 3.7
 * - Studio three-point lighting rig (Ambient + Key + Cool Rim + Warm Fill)
 * - ACESFilmic tone mapping with 1.12 exposure
 * - Spring kinematics with momentum decay (0.92), drag speed (1.6), and snap-to-center
 * - Click-to-center raycasting: side book centers smoothly, center book triggers read action
 * - Horizontal drag with pointer capture, wheel navigation, and autoplay drift
 */
export class ThreeDBookCarousel {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;

    // Exact Framer default parameters
    this.books = options.books || [];
    this.bookWidth = options.bookWidth ?? 4;
    this.bookHeight = options.bookHeight ?? 6;
    this.thickness = options.thickness ?? 0.4;
    this.gap = options.gap ?? 3.7;
    this.curve = options.curve ?? 0.6;
    this.baseRotation = options.baseRotation ?? 59;
    this.offsetY = options.offsetY ?? 0.35;
    this.floatingEffect = options.floatingEffect ?? false;
    this.clock = new THREE.Clock();

    this.dragSpeed = options.dragSpeed ?? 1.6;
    this.momentum = options.momentum ?? 0.92;
    this.autoplaySpeed = options.autoplaySpeed ?? 0.55;
    this.snapToCenter = options.snapToCenter ?? true;

    this.lightIntensity = options.lightIntensity ?? 1.2;
    this.shadowOpacity = options.shadowOpacity ?? 0.65;
    this.sheen = options.sheen ?? 0.55;

    this.cameraZ = options.cameraZ ?? 13.5;
    this.fov = options.fov ?? 50;
    this.tiltAngle = options.tiltAngle ?? 2;

    this.onCenterChange = options.onCenterChange || null;
    this.onSelectBook = options.onSelectBook || null;

    // Kinematics & state
    this.targetOffset = 0;
    this.currentOffset = 0;
    this.velocity = 0;
    this.isDragging = false;
    this.hasMoved = false;
    this.startX = 0;
    this.startY = 0;
    this.lastX = 0;
    this.lastTime = 0;
    this.startOffset = 0;
    this.lastCenterIndex = -1;
    this.disposed = false;

    this.bookGroups = [];
    this.textures = {};

    this.init();
  }

  init() {
    const width = this.container.clientWidth || 1200;
    const height = this.container.clientHeight || 500;

    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera with Framer perspective
    this.camera = new THREE.PerspectiveCamera(this.fov, width / height, 0.1, 1000);
    const initialZ = width < 480 ? 17.0 : (width < 768 ? 15.2 : (width < 1024 ? 14.2 : this.cameraZ));
    this.camera.position.z = initialZ;
    this.camera.position.y = 0;
    this.camera.rotation.x = THREE.MathUtils.degToRad(this.tiltAngle);

    // 3. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    // Clear existing children
    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
    this.container.appendChild(this.renderer.domElement);

    // 4. Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, this.lightIntensity * 0.6); // ~0.72
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, this.lightIntensity * 1.08); // ~1.3
    keyLight.position.set(7, 8, 11);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbceaff, 0.75); // cool rim
    rimLight.position.set(-10, 4, -5);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffedd3, 0.45); // warm fill
    fillLight.position.set(0, -6, 9);
    this.scene.add(fillLight);

    // 5. Box Geometry with Continuous UV wrap
    this.boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    const uv = this.boxGeometry.attributes.uv;
    uv.setXY(0, 0.96, 1); uv.setXY(1, 1, 1); uv.setXY(2, 0.96, 0); uv.setXY(3, 1, 0);
    uv.setXY(4, 0, 1);    uv.setXY(5, 0.05, 1); uv.setXY(6, 0, 0); uv.setXY(7, 0.05, 0);
    uv.setXY(8, 0, 1);    uv.setXY(9, 1, 1);    uv.setXY(10, 0, 0.96); uv.setXY(11, 1, 0.96);
    uv.setXY(12, 0, 0.04); uv.setXY(13, 1, 0.04); uv.setXY(14, 0, 0); uv.setXY(15, 1, 0);
    uv.setXY(16, 0, 1);   uv.setXY(17, 1, 1);   uv.setXY(18, 0, 0);    uv.setXY(19, 1, 0);
    uv.setXY(20, 1, 1);   uv.setXY(21, 0, 1);   uv.setXY(22, 1, 0);    uv.setXY(23, 0, 0);
    uv.needsUpdate = true;

    // 6. Procedural Soft Contact Drop Shadow
    this.shadowGeometry = new THREE.PlaneGeometry(1, 1);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
      grad.addColorStop(0.32, 'rgba(0, 0, 0, 0.28)');
      grad.addColorStop(0.68, 'rgba(0, 0, 0, 0.07)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    this.shadowMaterial = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: this.shadowOpacity,
      depthWrite: false
    });

    // 7. Raycaster & Pointer Interaction Tools
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.textureLoader = new THREE.TextureLoader();

    // 8. Build Book Meshes
    this.buildBooks();

    // 9. Bind Events
    this.bindEvents();

    // 10. Start Animation Loop
    this.animate();
  }

  buildBooks() {
    // Clear any previous meshes
    this.bookGroups.forEach(g => {
      if (g.userData.material) g.userData.material.dispose();
      this.scene.remove(g);
    });
    this.bookGroups = [];

    const numBooks = Math.max(1, this.books.length);
    // Framer loop: repeat array so there are at least 18 items for seamless wrap
    const totalCount = Math.max(18, Math.ceil(18 / numBooks) * numBooks);
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    for (let i = 0; i < totalCount; i++) {
      const bookData = this.books[i % numBooks];
      const coverUrl = bookData.coverUrl;

      let fullCoverUrl = coverUrl;
      if (fullCoverUrl && !fullCoverUrl.startsWith('/') && !fullCoverUrl.startsWith('http')) {
        fullCoverUrl = '/' + fullCoverUrl;
      }

      const material = new THREE.MeshStandardMaterial({
        map: null,
        color: 0xffffff,
        roughness: Math.max(0.15, 0.45 - this.sheen * 0.3),
        metalness: 0.05
      });

      let texture = this.textures[fullCoverUrl];
      if (texture) {
        material.map = texture;
        material.needsUpdate = true;
      } else if (fullCoverUrl) {
        texture = this.textureLoader.load(
          fullCoverUrl,
          (loadedTex) => {
            loadedTex.colorSpace = THREE.SRGBColorSpace;
            loadedTex.anisotropy = maxAnisotropy;
            loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
            loadedTex.magFilter = THREE.LinearFilter;
            loadedTex.generateMipmaps = true;
            loadedTex.needsUpdate = true;
            material.map = loadedTex;
            material.needsUpdate = true;
            this.updatePositions();
          },
          undefined,
          (err) => {
            console.warn('[ThreeDCarousel] Texture failed to load for', fullCoverUrl, err);
            // Procedural luxury book cover fallback
            const canvas = document.createElement('canvas');
            canvas.width = 300;
            canvas.height = 450;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#18181b';
              ctx.fillRect(0, 0, 300, 450);
              ctx.strokeStyle = '#c5a059';
              ctx.lineWidth = 3;
              ctx.strokeRect(12, 12, 276, 426);
              ctx.fillStyle = '#f4f4f5';
              ctx.font = 'bold 22px Georgia, serif';
              ctx.textAlign = 'center';
              ctx.fillText(bookData.title || 'Liréa Book', 150, 200, 260);
              ctx.font = '14px sans-serif';
              ctx.fillStyle = '#c5a059';
              ctx.fillText(bookData.author || 'Renowned Author', 150, 240, 260);
              const fbTex = new THREE.CanvasTexture(canvas);
              fbTex.colorSpace = THREE.SRGBColorSpace;
              material.map = fbTex;
              material.needsUpdate = true;
            }
          }
        );
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAnisotropy;
        this.textures[fullCoverUrl] = texture;
        material.map = texture;
      }

      const group = new THREE.Group();
      const bookMesh = new THREE.Mesh(this.boxGeometry, material);
      const shadowMesh = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial);
      shadowMesh.rotation.x = -Math.PI / 2;

      group.add(bookMesh);
      group.add(shadowMesh);

      group.userData = {
        index: i,
        bookIndex: i % numBooks,
        book: bookData,
        bookMesh,
        shadowMesh,
        material
      };

      this.scene.add(group);
      this.bookGroups.push(group);
    }

    this.updatePositions();
  }

  updatePositions() {
    const c = this.bookGroups.length;
    if (c === 0) return;
    const l = c / 2;
    const f = THREE.MathUtils.degToRad(this.baseRotation); // 59 deg
    const h = this.bookWidth * 0.5 * (1 - Math.cos(f));

    const time = this.clock ? this.clock.getElapsedTime() : 0;
    this.bookGroups.forEach((group, n) => {
      // Relative distance r from current animated offset
      const r = ((n - this.currentOffset + l) % c + c) % c - l;
      const d = Math.abs(r);

      // Expanded visible frame: 7-9 books gracefully curve across the wide horizon
      if (d > 4.8) {
        group.visible = false;
        return;
      }
      group.visible = true;

      group.userData.bookMesh.scale.set(this.bookWidth, this.bookHeight, this.thickness);
      group.userData.bookMesh.position.set(0, 0, 0);

      const s = this.bookWidth * 1.25;
      const u = Math.sign(r) || 0;
      const p = Math.min(1, d);
      const m = -u * f * p; // Tangential Y rotation
      const g = u * (d * this.gap + h * p); // Curved X position

      let floatY = 0;
      let v = -d * 0.04 * this.curve; // Receding Z depth

      if (this.floatingEffect) {
        // Authentic Shutabug deep cylindrical rotunda curvature
        v = - (Math.pow(d, 1.42) * 1.55 * this.curve);
        // Weightless levitation harmonic wave
        floatY = Math.sin(time * 1.7 + n * 0.45) * 0.16;
        // Soft responsive shadow pulsing with levitation
        const shadowScale = Math.max(0.65, 1.0 - floatY * 0.5);
        group.userData.shadowMesh.scale.set(s * shadowScale, s * 0.75 * shadowScale, 1);
        group.userData.shadowMesh.position.set(0, -this.bookHeight / 2 - 0.22, 0);
        if (group.userData.shadowMesh.material) {
          group.userData.shadowMesh.material.opacity = Math.max(0.12, (0.55 - floatY * 0.5) * Math.max(0, 1 - d * 0.22));
        }
      } else {
        group.userData.shadowMesh.scale.set(s, s * 0.75, 1);
        group.userData.shadowMesh.position.set(0, -this.bookHeight / 2 - 0.02, 0);
      }

      group.position.set(g, this.offsetY + floatY, v);
      group.rotation.set(0, m, 0);
    });
  }

  animate() {
    if (this.disposed) return;
    this.animationFrameId = requestAnimationFrame(() => this.animate());

    // 1. Idle autoplay drift
    if (!this.isDragging && Math.abs(this.velocity) < 0.001) {
      if (this.autoplaySpeed !== 0) {
        this.targetOffset += this.autoplaySpeed * 0.015;
      }
    }

    // 2. Momentum flick & snap-to-center physics
    if (!this.isDragging && Math.abs(this.velocity) > 1e-4) {
      this.targetOffset -= this.velocity;
      this.velocity *= this.momentum;
      if (this.snapToCenter && Math.abs(this.velocity) < 0.003) {
        this.targetOffset += (Math.round(this.targetOffset) - this.targetOffset) * 0.09;
      }
    }

    // 3. Smooth spring lerp
    this.currentOffset += (this.targetOffset - this.currentOffset) * 0.24;

    this.updatePositions();
    this.renderer.render(this.scene, this.camera);

    // Notify center index changes
    if (this.books.length > 0) {
      const centerRaw = Math.round(this.currentOffset) % this.books.length;
      const normalizedCenter = (centerRaw + this.books.length) % this.books.length;
      if (normalizedCenter !== this.lastCenterIndex) {
        this.lastCenterIndex = normalizedCenter;
        if (typeof this.onCenterChange === 'function') {
          this.onCenterChange(this.books[normalizedCenter], normalizedCenter);
        }
      }
    }
  }

  bindEvents() {
    const el = this.container;
    el.style.cursor = 'grab';
    el.style.touchAction = 'pan-y';

    this.onPointerDown = (t) => {
      this.isDragging = true;
      this.hasMoved = false;
      this.startX = t.clientX;
      this.startY = t.clientY;
      this.lastX = t.clientX;
      this.lastTime = performance.now();
      this.startOffset = this.targetOffset;
      this.velocity = 0;
      el.style.cursor = 'grabbing';
      if (el.setPointerCapture) {
        try { el.setPointerCapture(t.pointerId); } catch (_) {}
      }
    };

    this.onPointerMove = (t) => {
      if (!this.isDragging) return;
      const dx = t.clientX - this.startX;
      const dy = t.clientY - this.startY;
      
      // If movement is predominantly horizontal, capture pointer and rotate carousel
      if (Math.abs(dx) > Math.abs(dy) + 4) {
        if (!this.hasMoved && el.setPointerCapture && this.activePointerId !== undefined) {
          try { el.setPointerCapture(this.activePointerId); } catch (_) {}
        }
        this.hasMoved = true;
        const now = performance.now();
        const dt = Math.max(1, now - this.lastTime);
        this.velocity = ((t.clientX - this.lastX) / dt) * 0.032;
        this.lastX = t.clientX;
        this.lastTime = now;
        this.targetOffset = this.startOffset - dx * this.dragSpeed * 0.010;
      }
    };

    let lastSelectTime = 0;
    const triggerBookSelection = (clientX, clientY) => {
      const now = performance.now();
      if (now - lastSelectTime < 500) return false;

      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);

      const meshes = this.bookGroups.filter(g => g.visible).map(g => g.userData.bookMesh);
      const hits = this.raycaster.intersectObjects(meshes, false);

      if (hits.length > 0) {
        const group = hits[0].object.parent;
        if (group && group.userData && group.userData.book) {
          lastSelectTime = now;
          if (typeof this.onSelectBook === 'function') {
            this.onSelectBook(group.userData.book);
            return true;
          }
        }
      }
      return false;
    };

    this.onPointerUp = (t) => {
      if (this.isDragging) {
        this.isDragging = false;
        el.style.cursor = 'grab';
        if (el.releasePointerCapture) {
          try { el.releasePointerCapture(t.pointerId); } catch (_) {}
        }

        // Raycasting click: clicking on any book in the carousel opens that book's product page
        if (!this.hasMoved) {
          triggerBookSelection(t.clientX, t.clientY);
        }
      }
    };

    this.onClick = (t) => {
      if (!this.hasMoved) {
        triggerBookSelection(t.clientX, t.clientY);
      }
    };

    this.onWheel = (e) => {
      // Laptop / Trackpad Scroll Fix: Only capture explicit horizontal scroll gestures (deltaX)
      // When the user scrolls vertically (deltaY), DO NOT TOUCH IT so the browser scrolls the page down naturally!
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
        this.targetOffset += e.deltaX * 0.0016;
      }
    };

    this.onHoverMove = (e) => {
      if (this.isDragging) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);

      const meshes = this.bookGroups.filter(g => g.visible).map(g => g.userData.bookMesh);
      const hits = this.raycaster.intersectObjects(meshes, false);
      el.style.cursor = (hits.length > 0) ? 'pointer' : 'grab';
    };

    this.onDblClick = (t) => {
      triggerBookSelection(t.clientX, t.clientY);
    };

    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onHoverMove);
    el.addEventListener('click', this.onClick);
    el.addEventListener('dblclick', this.onDblClick);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: true });

    // ResizeObserver
    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width <= 0 || height <= 0) return;
        this.camera.position.z = width < 480 ? 17.0 : (width < 768 ? 15.2 : (width < 1024 ? 14.2 : this.cameraZ));
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
      }
    });
    this.resizeObserver.observe(el);
  }

  next() {
    this.targetOffset += 1;
  }

  prev() {
    this.targetOffset -= 1;
  }

  goToIndex(index) {
    if (this.books.length === 0) return;
    const current = Math.round(this.targetOffset) % this.books.length;
    const normalized = (current + this.books.length) % this.books.length;
    let diff = index - normalized;
    if (diff > this.books.length / 2) diff -= this.books.length;
    if (diff < -this.books.length / 2) diff += this.books.length;
    this.targetOffset += diff;
  }

  dispose() {
    this.disposed = true;
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);

    const el = this.container;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointermove', this.onHoverMove);
    el.removeEventListener('click', this.onClick);
    el.removeEventListener('dblclick', this.onDblClick);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('wheel', this.onWheel);

    if (this.resizeObserver) this.resizeObserver.disconnect();

    this.boxGeometry.dispose();
    this.shadowGeometry.dispose();
    this.shadowMaterial.dispose();

    Object.values(this.textures).forEach(tex => tex.dispose());
    this.bookGroups.forEach(g => {
      if (g.userData.material) g.userData.material.dispose();
    });

    this.scene.clear();
    this.renderer.forceContextLoss();
    this.renderer.dispose();
    if (el && this.renderer.domElement && el.contains(this.renderer.domElement)) {
      el.removeChild(this.renderer.domElement);
    }
  }
}
