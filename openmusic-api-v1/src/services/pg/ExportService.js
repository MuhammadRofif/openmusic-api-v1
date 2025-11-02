const { Pool } = require('pg');
const NotFoundError = require('../../exceptions/NotFoundError');

class ExportService {
  constructor() {
    this._pool = new Pool();
  }

  async getExportPayload(playlistId) {
    const p = await this._pool.query(
      `SELECT p.id, p.name FROM playlists p WHERE p.id=$1`, [playlistId]
    );
    if (!p.rowCount) throw new NotFoundError('Playlist tidak ditemukan');

    const s = await this._pool.query(
      `SELECT s.id, s.title, s.performer
       FROM playlist_songs ps JOIN songs s ON s.id=ps.song_id
       WHERE ps.playlist_id=$1`, [playlistId]
    );

    return {
      playlist: { id: p.rows[0].id, name: p.rows[0].name, songs: s.rows },
    };
  }
}

module.exports = ExportService;
