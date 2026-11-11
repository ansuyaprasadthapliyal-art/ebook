const fs = require('fs');

const pngBuffer = fs.readFileSync('public/icon-seal-32.png');
const pngLength = pngBuffer.length;

// Construct ICO header + directory entry (22 bytes total)
const icoHeader = Buffer.alloc(22);

// Header
icoHeader.writeUInt16LE(0, 0); // Reserved
icoHeader.writeUInt16LE(1, 2); // Type 1 = ICO
icoHeader.writeUInt16LE(1, 4); // 1 Image

// Directory Entry
icoHeader.writeUInt8(32, 6);        // Width 32
icoHeader.writeUInt8(32, 7);        // Height 32
icoHeader.writeUInt8(0, 8);         // Colors (0 = 256+)
icoHeader.writeUInt8(0, 9);         // Reserved
icoHeader.writeUInt16LE(1, 10);     // Color planes
icoHeader.writeUInt16LE(32, 12);    // Bits per pixel
icoHeader.writeUInt32LE(pngLength, 14); // Image size in bytes
icoHeader.writeUInt32LE(22, 18);    // Offset (22 bytes from start)

const fullIco = Buffer.concat([icoHeader, pngBuffer]);

fs.writeFileSync('favicon.ico', fullIco);
fs.writeFileSync('public/favicon.ico', fullIco);
if (fs.existsSync('dist/favicon.ico')) {
  fs.writeFileSync('dist/favicon.ico', fullIco);
}

console.log(`Successfully replaced 243.1 KB favicon with ${fullIco.length} bytes (${(fullIco.length/1024).toFixed(2)} KB) optimized ICO!`);
