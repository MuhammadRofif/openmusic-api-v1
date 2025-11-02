const redis = require('redis');
const config = require('../../utils/config');

class CacheService {
  constructor() {
    this._client = redis.createClient({ socket: { host: config.redis.host, port: 6379 } });
    this._client.on('error', (e) => console.error('Redis error:', e));
    this._ready = this._client.connect();
  }

  async get(key) {
    await this._ready;
    const val = await this._client.get(key);
    if (!val) throw new Error('Cache not found');
    return val;
  }

  async set(key, value, ttlSec = 1800) { // 30 menit
    await this._ready;
    await this._client.set(key, value, { EX: ttlSec });
  }

  async delete(key) {
    await this._ready;
    await this._client.del(key);
  }
}

module.exports = CacheService;
