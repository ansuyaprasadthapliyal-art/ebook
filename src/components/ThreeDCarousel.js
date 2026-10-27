import * as THREE from 'three';

/**
 * Liréa Books — 3D Hardcover Book Carousel Engine
 * 100% faithful replication of the Framer 3D Book Carousel
 * (https://www.framer.com/marketplace/components/3d-book-carousel/)
 *
 * Features:
 * - True 3D Hardcover Book meshes with realistic thickness, spine, and paper edge textures
 * - Smooth cylindrical arc layout with depth falloff and soft contact floor shadows
 * - Interactive click-to-center raycasting with spring-damped lerp kinematics
 * - Touch & pointer drag physics with inertial snap-to-center
 * - Center book click-to-read integration with Liréa's reader
 */

export class ThreeDBookCarousel {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    if (!this.container) return;

    this.options = Object.assign({
      books: [],
      radius: 7.2,
      angleStep: 0.34,
      bookWidth: 2.35,
      bookHeight: 3.40,
      bookDepth: 0.34,
      onSelectBook: null,
      onCenterChange: null
    }, options);

    this.books = this.options.books || [];
    this.bookMeshes = [];
    this.shadowMeshes = [];
    this.currentIndex = 0;
    this.currentOffset = 0;
    this.targetOffset = 0;

    this.isDragging = false;
    this.startX = 0;
    this.dragStartOffset = 0;
    this.pointerMoved = false;
    this.velocity = 0;
    this.lastPointerX = 0;
    this.lastPointerTime = 0;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.textureLoader = new THREE.TextureLoader();
    this.paperTexture = this.createProceduralPaperTexture();
    this.shadowTexture = this.createProceduralShadowTexture();

    this.initScene();
    this.createBooks();
    this.bindEvents();
    this.animate();
  }

  createProceduralPaperTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f7f2e8';
    ctx.fillRect(0, 0, 128, 256);

    ctx.strokeStyle = '#e6decb';
    ctx.lineWidth = 1;
    for (let y = 3; y < 256; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  createProceduralShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(0.4, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.06)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 128, 0, Math.PI * 2);
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
  }

  createSpineTexture(book) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Gradient background matching book theme
    const bg = ctx.createLinearGradient(0, 0, 64, 0);
    bg.addColorStop(0, '#1a1816');
    bg.addColorStop(0.5, '#2c2723');
    bg.addColorStop(1, '#1a1816');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 64, 512);

    // Gold decorative lines at top and bottom
    ctx.fillStyle = '#c5a059';
    ctx.fillRect(10, 24, 44, 2);
    ctx.fillRect(10, 28, 44, 1);
    ctx.fillRect(10, 484, 44, 1);
    ctx.fillRect(10, 488, 44, 2);

    // Vertical title
    ctx.save();
    ctx.translate(32, 256);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#eadecc';
    ctx.font = 'bold 18px "Literata", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const title = (book.title || 'Liréa Book').slice(0, 28).toUpperCase();
    ctx.fillText(title, 0, 0);
    ctx.restore();

    return new THREE.CanvasTexture(canvas);
  }

  initScene() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || 560;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    this.camera.position.set(0, 0.2, 7.3);
    this.camera.lookAt(0, -0.05, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.canvas = this.renderer.domElement;
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.cursor = 'grab';
    this.container.appendChild(this.canvas);

    // Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.4);
    keyLight.position.set(4, 7, 7);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xedf3ff, 0.7);
    fillLight.position.set(-5, 4, 5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffeedd, 0.45);
    rimLight.position.set(0, 8, -2);
    this.scene.add(rimLight);
  }

  createBooks() {
    const { bookWidth, bookHeight, bookDepth } = this.options;
    const geom = new THREE.BoxGeometry(bookWidth, bookHeight, bookDepth);

    // Shared shadow geometry
    const shadowGeom = new THREE.PlaneGeometry(bookWidth * 1.25, bookDepth * 5.5);
    const shadowMatBase = new THREE.MeshBasicMaterial({
      map: this.shadowTexture,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });

    this.books.forEach((book, idx) => {
      // Load front cover texture
      const coverTex = this.textureLoader.load(
        book.coverUrl || 'covers/cover-fallback.svg',
        tex => {
          tex.colorSpace = THREE.SRGBColorSpace;
        }
      );
      coverTex.generateMipmaps = true;
      coverTex.minFilter = THREE.LinearMipmapLinearFilter;

      const spineTex = this.createSpineTexture(book);

      // Materials for 6 faces: [Right, Left(Spine), Top, Bottom, Front, Back]
      const paperMat = new THREE.MeshStandardMaterial({
        map: this.paperTexture,
        roughness: 0.85,
        metalness: 0.02
      });

      const spineMat = new THREE.MeshStandardMaterial({
        map: spineTex,
        roughness: 0.42,
        metalness: 0.08
      });

      const coverMat = new THREE.MeshStandardMaterial({
        map: coverTex,
        roughness: 0.28,
        metalness: 0.04
      });

      const backMat = new THREE.MeshStandardMaterial({
        color: 0x181614,
        roughness: 0.6,
        metalness: 0.05
      });

      const materials = [
        paperMat,   // +X (Page edges)
        spineMat,   // -X (Book spine)
        paperMat,   // +Y (Top pages)
        paperMat,   // -Y (Bottom pages)
        coverMat,   // +Z (Front cover)
        backMat     // -Z (Back cover)
      ];

      const mesh = new THREE.Mesh(geom, materials);
      mesh.userData = {
        bookIndex: idx,
        bookData: book
      };
      this.scene.add(mesh);
      this.bookMeshes.push(mesh);

      // Soft contact shadow disc on floor
      const shadowMat = shadowMatBase.clone();
      const shadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = -bookHeight / 2 - 0.06;
      this.scene.add(shadowMesh);
      this.shadowMeshes.push(shadowMesh);
    });

    this.updateLayout();
  }

  updateLayout() {
    const { radius, angleStep, bookHeight } = this.options;
    const total = this.books.length;
    if (total === 0) return;

    this.bookMeshes.forEach((mesh, idx) => {
      const delta = idx - this.currentOffset;
      const angle = delta * angleStep;

      // Curved cylindrical arc arrangement
      const x = radius * Math.sin(angle);
      const z = radius * (Math.cos(angle) - 1);
      const y = -Math.abs(delta) * 0.04;

      mesh.position.set(x, y, z);

      // Angled inward toward center
      mesh.rotation.y = -angle * 0.90;
      mesh.rotation.x = 0;
      mesh.rotation.z = -delta * 0.015;

      // Scale: prominent center book, subtle receding depth for outer books
      const dist = Math.abs(delta);
      const scale = Math.max(0.78, 1.0 - dist * 0.045);
      mesh.scale.set(scale, scale, scale);

      // Position contact shadow synchronously beneath each book
      const shadow = this.shadowMeshes[idx];
      if (shadow) {
        shadow.position.set(x, -bookHeight * scale / 2 - 0.08, z);
        shadow.rotation.z = -mesh.rotation.y;
        shadow.scale.set(scale, scale, scale);
        shadow.material.opacity = Math.max(0.12, 0.48 - dist * 0.08);
      }
    });

    // Check if center book changed
    const roundedCenter = Math.round(this.currentOffset);
    if (roundedCenter !== this.currentIndex && roundedCenter >= 0 && roundedCenter < total) {
      this.currentIndex = roundedCenter;
      if (typeof this.options.onCenterChange === 'function') {
        this.options.onCenterChange(this.books[this.currentIndex], this.currentIndex);
      }
    }
  }

  bindEvents() {
    this.onPointerDown = this.handlePointerDown.bind(this);
    this.onPointerMove = this.handlePointerMove.bind(this);
    this.onPointerUp = this.handlePointerUp.bind(this);
    this.onResize = this.handleResize.bind(this);

    this.canvas.addEventListener('pointerdown', this.onPointerDown, { passive: false });
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp, { passive: true });
    window.addEventListener('pointercancel', this.onPointerUp, { passive: true });
    window.addEventListener('resize', this.onResize, { passive: true });
  }

  handlePointerDown(ev) {
    this.isDragging = true;
    this.pointerMoved = false;
    this.startX = ev.clientX;
    this.lastPointerX = ev.clientX;
    this.lastPointerTime = performance.now();
    this.dragStartOffset = this.targetOffset;
    this.velocity = 0;
    this.canvas.style.cursor = 'grabbing';
  }

  handlePointerMove(ev) {
    if (!this.isDragging) return;
    const dx = ev.clientX - this.startX;
    if (Math.abs(dx) > 4) {
      this.pointerMoved = true;
    }

    const now = performance.now();
    const dt = Math.max(1, now - this.lastPointerTime);
    this.velocity = (ev.clientX - this.lastPointerX) / dt;
    this.lastPointerX = ev.clientX;
    this.lastPointerTime = now;

    const width = this.container.clientWidth || 1000;
    // Drag sensitivity
    const offsetDelta = -(dx / (width * 0.32));
    this.targetOffset = this.dragStartOffset + offsetDelta;
  }

  handlePointerUp(ev) {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.canvas.style.cursor = 'grab';

    if (!this.pointerMoved) {
      // Clean click detected! Hit test with raycaster
      this.handleClick(ev);
    } else {
      // Apply momentum flick
      const momentum = -this.velocity * 4.0;
      this.targetOffset += momentum;

      // Snap cleanly to nearest book
      const maxIdx = Math.max(0, this.books.length - 1);
      this.targetOffset = Math.max(0, Math.min(maxIdx, Math.round(this.targetOffset)));
    }
  }

  handleClick(ev) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObjects(this.bookMeshes);

    if (intersects.length > 0) {
      const clickedMesh = intersects[0].object;
      const clickedIdx = clickedMesh.userData.bookIndex;
      const clickedBook = clickedMesh.userData.bookData;

      const distFromCenter = Math.abs(clickedIdx - this.currentOffset);

      if (distFromCenter < 0.45) {
        // Clicking center active book opens it!
        if (typeof this.options.onSelectBook === 'function') {
          this.options.onSelectBook(clickedBook, clickedIdx);
        }
      } else {
        // Clicking side book smoothly glides that book to the center!
        this.goToIndex(clickedIdx);
      }
    }
  }

  goToIndex(idx) {
    const maxIdx = Math.max(0, this.books.length - 1);
    this.targetOffset = Math.max(0, Math.min(maxIdx, idx));
  }

  next() {
    this.goToIndex(Math.round(this.targetOffset) + 1);
  }

  prev() {
    this.goToIndex(Math.round(this.targetOffset) - 1);
  }

  handleResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || 560;

    this.camera.aspect = width / height;
    // Responsive camera distance
    if (width < 640) {
      this.camera.position.z = 8.6;
      this.camera.position.y = 0.3;
    } else if (width < 1024) {
      this.camera.position.z = 7.8;
      this.camera.position.y = 0.25;
    } else {
      this.camera.position.z = 7.3;
      this.camera.position.y = 0.2;
    }
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }

  animate() {
    this.animId = requestAnimationFrame(this.animate.bind(this));

    // Silky smooth spring-damped lerp
    const lerpFactor = this.isDragging ? 0.22 : 0.088;
    this.currentOffset += (this.targetOffset - this.currentOffset) * lerpFactor;

    this.updateLayout();
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.renderer.dispose();
  }
}
