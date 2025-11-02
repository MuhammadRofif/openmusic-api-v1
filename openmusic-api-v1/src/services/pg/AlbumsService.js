const { nanoid } = require('nanoid');
const pool = require('../../db/pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');

class AlbumsService {
  constructor(cacheService) {
    this._pool = pool;
    this._cacheService = cacheService;
  }

  async addAlbum({ name, year }) {
    const id = `album-${nanoid(16)}`;
    const r = await this._pool.query(
      'INSERT INTO albums (id, name, year) VALUES ($1,$2,$3) RETURNING id',
      [id, name, year],
    );
    if (!r.rowCount) throw new InvariantError('Album gagal ditambahkan');
    return r.rows[0].id;
  }

  async getAlbumById(id) {
    const a = await this._pool.query('SELECT * FROM albums WHERE id=$1', [id]);
    if (!a.rowCount) throw new NotFoundError('Album tidak ditemukan');
    const album = a.rows[0];

    const s = await this._pool.query(
      'SELECT id, title, performer FROM songs WHERE album_id=$1 ORDER BY created_at ASC NULLS LAST',
      [id],
    );

    const fileCol = album.cover_url ?? album.cover ?? null;
    const coverUrl = fileCol
      ? `http://${process.env.HOST}:${process.env.PORT}/upload/covers/${fileCol}`
      : null;

    return {
      id: album.id,
      name: album.name,
      year: album.year,
      coverUrl,
      songs: s.rows,
    };
  }

  async editAlbumById(id, { name, year }) {
    const r = await this._pool.query(
      'UPDATE albums SET name=$1, year=$2, updated_at=NOW() WHERE id=$3 RETURNING id',
      [name, year, id],
    );
    if (!r.rowCount) throw new NotFoundError('Gagal memperbarui album. Id tidak ditemukan');
  }

  async deleteAlbumById(id) {
    const r = await this._pool.query('DELETE FROM albums WHERE id=$1 RETURNING id', [id]);
    if (!r.rowCount) throw new NotFoundError('Album gagal dihapus. Id tidak ditemukan');
  }

  async verifyAlbumId(id) {
    const q = await this._pool.query('SELECT id FROM albums WHERE id=$1', [id]);
    if (!q.rowCount) throw new NotFoundError('Album tidak ditemukan');
  }

  async updateCover(id, filename) {
    await this._pool.query(
      'UPDATE albums SET cover_url=$1, updated_at=NOW() WHERE id=$2',
      [filename, id],
    );
  }

  async likeAlbum(albumId, userId) {
    const cek = await this._pool.query(
      'SELECT id FROM user_album_likes WHERE album_id=$1 AND user_id=$2',
      [albumId, userId],
    );
    if (cek.rowCount) throw new InvariantError('Anda sudah menyukai album ini');

    const id = `like-${nanoid(16)}`;
    await this._pool.query(
      'INSERT INTO user_album_likes (id, user_id, album_id, created_at) VALUES ($1,$2,$3,NOW())',
      [id, userId, albumId],
    );
    await this._cacheService.delete(`album-likes:${albumId}`);
  }

  async unlikeAlbum(albumId, userId) {
    const del = await this._pool.query(
      'DELETE FROM user_album_likes WHERE album_id=$1 AND user_id=$2 RETURNING id',
      [albumId, userId],
    );
    if (!del.rowCount) throw new InvariantError('Like tidak ditemukan');
    await this._cacheService.delete(`album-likes:${albumId}`);
  }

  async getAlbumLikes(albumId) {
    try {
      const cached = await this._cacheService.get(`album-likes:${albumId}`);
      return { likes: Number(cached), source: 'cache' };
    } catch {
      const q = await this._pool.query(
        'SELECT COUNT(*)::int AS likes FROM user_album_likes WHERE album_id=$1',
        [albumId],
      );
      const likes = q.rows[0].likes;
      await this._cacheService.set(`album-likes:${albumId}`, likes);
      return { likes, source: 'db' };
    }
  }
}

module.exports = AlbumsService;
