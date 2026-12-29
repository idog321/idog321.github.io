// Pictures for the trail band's two pages: the 1200 x 630 card that /bands/ and
// /maps/jdf/band/ show when somebody shares a link, and small copies of the free maps' cover
// for /maps/jdf/band/ (the trail page's own copy is 960 px wide, far more than a thumbnail
// needs). A photo off the phone carries where it was taken; a file written here is new and
// has none of that, and the script stops if it finds any.
//
//   node scripts/band-images.mjs <folder holding IMG_3695.JPG>
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import sharp from 'sharp';

const from = process.argv[2];
if (!from) throw new Error('usage: node scripts/band-images.mjs <folder holding IMG_3695.JPG>');
const out = 'public/Images';
mkdirSync(`${out}/band`, { recursive: true });
mkdirSync(`${out}/bands`, { recursive: true });

const written = [];
async function write(image, file) {
  await image.toFile(`${out}/${file}`);
  written.push(file);
}

// The share card: the coiled bands. A picture of a whole side of the band, flat and sharp,
// would be enough to print a copy from, so none goes on the site.
await write(
  sharp(`${from}/IMG_3695.JPG`)
    .extract({ left: 0, top: 48, width: 2048, height: 1075 })
    .resize(1200, 630)
    .jpeg({ quality: 84, mozjpeg: true }),
  'bands/coiled-share.jpg'
);

// The maps' cover as the card shows it: 290 px wide on a laptop, 150 on a tablet, 88 on a phone.
const cover = 'public/Images/maps/jdf/cover.jpg';
for (const w of [300, 600]) {
  await write(sharp(cover).resize({ width: w }).webp({ quality: 82, effort: 6 }), `band/jdf-maps-cover-${w}.webp`);
}
await write(sharp(cover).resize({ width: 600 }).jpeg({ quality: 82, mozjpeg: true }), 'band/jdf-maps-cover-600.jpg');

// Nothing from the camera may be left in a published file.
let total = 0;
for (const file of written) {
  const bytes = readFileSync(`${out}/${file}`);
  const left = ['Exif', 'EXIF', 'XMP ', 'xmpmeta', 'iPhone', 'ICC_PROFILE'].filter((mark) => bytes.includes(mark));
  if (left.length) throw new Error(`${file} still carries ${left.join(', ')}`);
  total += statSync(`${out}/${file}`).size;
}
console.log(`${written.length} files, ${(total / 1024).toFixed(0)} KB, no camera metadata in any of them`);
