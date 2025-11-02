const fs = require('fs');
const path = require('path');
const { randomBytes } = require('crypto');

class StorageService {
  constructor(folder) {
    this._folder = folder;
  if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true }); }

  writeFile(file, meta) {
    const ext = (meta?.filename && path.extname(meta.filename)) || '.jpg';
    const filename = `${Date.now()}-${randomBytes(6).toString('hex')}${ext}`;
    const filepath = path.resolve(this._folder, filename);

    const fileStream = fs.createWriteStream(filepath);
    return new Promise((resolve, reject) => {
      fileStream.on('error', reject);
      file.pipe(fileStream);
      file.on('end', () => resolve(filename));
    });
  }
}
module.exports = StorageService;
