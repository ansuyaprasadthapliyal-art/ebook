const fs = require('fs');

let adminJs = fs.readFileSync('src/admin/admin.js', 'utf8');

const oldPopulateFn = `function populateAlternateCovers(book) {
  const container = document.getElementById('edit-cover-alternates-grid');
  if (!container) return;
  container.innerHTML = '';

  // Look for curated options
  const curated = (CURATED_OPTIONS || []).find(c => c.id === book.id);
  const options = [];

  if (curated && Array.isArray(curated.options)) {
    curated.options.forEach(opt => {
      options.push({
        url: opt.file.startsWith('/') ? opt.file.slice(1) : opt.file,
        label: opt.publisher || opt.label || 'Edition'
      });
    });
  } else {
    // Generate standard options
    options.push(
      { url: \`covers/\${book.id}.jpg\`, label: 'Current' },
      { url: \`covers/studio_options/\${book.id}-fineart.jpg\`, label: 'Fine-Art' },
      { url: 'covers/the-attention-advantage.jpg', label: 'Founder' },
      { url: 'covers/meditations_master_edition.jpg', label: 'Luxury' }
    );
  }

  options.forEach((opt, idx) => {
    const thumb = document.createElement('div');
    thumb.style.cursor = 'pointer';
    thumb.style.borderRadius = '6px';
    thumb.style.overflow = 'hidden';
    thumb.style.border = '1px solid var(--admin-border)';
    thumb.style.aspectRatio = '2/3';
    thumb.style.position = 'relative';
    thumb.setAttribute('title', \`Click to use \${opt.label}\`);

    thumb.innerHTML = \`
      <img src="\${opt.url}" alt="\${opt.label}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='covers/book-focus-architecture.jpg'">
      <span style="position: absolute; bottom: 2px; left: 2px; right: 2px; background: rgba(0,0,0,0.8); color: #fff; font-size: 8px; text-align: center; border-radius: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 1px 2px;">\${opt.label}</span>
    \`;

    thumb.addEventListener('click', () => {
      const coverInput = document.getElementById('edit-cover-url-input');
      const coverPreview = document.getElementById('edit-cover-preview');
      if (coverInput) coverInput.value = opt.url;
      if (coverPreview) coverPreview.src = opt.url;
    });

    container.appendChild(thumb);
  });
}`;

const newPopulateFn = `function populateAlternateCovers(book) {
  const container = document.getElementById('edit-cover-alternates-grid');
  if (!container) return;
  container.innerHTML = '';

  const cleanId = (book.id || 'book').trim();
  const cleanCover = book.cover || \`covers/\${cleanId}.jpg\`;
  const options = [];

  // 1. Current Active Edition Cover for THIS book only
  options.push({ url: cleanCover, label: 'Current Active' });

  // 2. Specific genuine variants for THIS book only (Fine-Art / Studio / Collector)
  options.push({ url: \`covers/studio_options/\${cleanId}-fineart.jpg\`, label: 'Fine-Art' });
  options.push({ url: \`covers/\${cleanId}-collector.jpg\`, label: 'Collector' });
  options.push({ url: \`covers/\${cleanId}.webp\`, label: 'High-Res WebP' });

  let validCount = 0;

  options.forEach((opt) => {
    const thumb = document.createElement('div');
    thumb.style.cursor = 'pointer';
    thumb.style.borderRadius = '6px';
    thumb.style.overflow = 'hidden';
    thumb.style.border = '1px solid var(--admin-border)';
    thumb.style.aspectRatio = '2/3';
    thumb.style.position = 'relative';
    thumb.style.background = 'var(--admin-surface-subtle)';
    thumb.setAttribute('title', \`Click to select \${opt.label} for \${book.title || cleanId}\`);

    const img = document.createElement('img');
    img.src = opt.url;
    img.alt = opt.label;
    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
    
    // Auto-hide any variant that does not genuinely exist on disk for this book
    img.onerror = () => {
      thumb.style.display = 'none';
    };

    const labelBadge = document.createElement('span');
    labelBadge.textContent = opt.label;
    labelBadge.style.cssText = 'position: absolute; bottom: 2px; left: 2px; right: 2px; background: rgba(0,0,0,0.85); color: #fff; font-size: 8px; text-align: center; border-radius: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 1px 2px; font-weight: 600;';

    thumb.appendChild(img);
    thumb.appendChild(labelBadge);

    thumb.addEventListener('click', () => {
      const coverInput = document.getElementById('edit-cover-url-input');
      const coverPreview = document.getElementById('edit-cover-preview');
      if (coverInput) coverInput.value = opt.url;
      if (coverPreview) coverPreview.src = opt.url;
      
      // Highlight selected
      container.querySelectorAll('div').forEach(t => t.style.borderColor = 'var(--admin-border)');
      thumb.style.borderColor = '#10b981';
    });

    container.appendChild(thumb);
    validCount++;
  });
}`;

if (adminJs.includes('function populateAlternateCovers(book) {')) {
  adminJs = adminJs.replace(oldPopulateFn, newPopulateFn);
  fs.writeFileSync('src/admin/admin.js', adminJs, 'utf8');
  console.log('Successfully modernized populateAlternateCovers in src/admin/admin.js!');
} else {
  console.error('Target function not found in src/admin/admin.js');
}
