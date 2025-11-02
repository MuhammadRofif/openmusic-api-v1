const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const AuthorizationError = require('../../exceptions/AuthorizationError');
const NotFoundError = require('../../exceptions/NotFoundError');

class PlaylistsService {
  constructor(collaborationsService, activitiesService) {
    this._pool = new Pool();
    this._collaborationsService = collaborationsService;
    this._activities = activitiesService;
  }

  async verifyPlaylistOwner(playlistId, ownerId) {
    const res = await this._pool.query(
      'SELECT owner FROM playlists WHERE id=$1',
      [playlistId]
    );
    if (!res.rowCount) throw new NotFoundError('Playlist tidak ditemukan');
    const { owner } = res.rows[0];
    if (owner !== ownerId)
      throw new AuthorizationError('Anda tidak berhak mengakses resource ini');
  }

  async verifyPlaylistAccess(playlistId, userId) {
    try {
      await this.verifyPlaylistOwner(playlistId, userId);
    } catch (error) {
      if (error.name === 'AuthorizationError') {
        await this._collaborationsService.verifyCollaborator(playlistId, userId);
      } else {
        throw error;
      }
    }
  }

  async addPlaylist({ name, owner }) {
    const id = `playlist-${nanoid(16)}`;
    const res = await this._pool.query(
      'INSERT INTO playlists(id,name,owner) VALUES($1,$2,$3) RETURNING id',
      [id, name, owner]
    );
    return res.rows[0].id;
  }

  async getPlaylists(owner) {
    if (this._collaborationsService) {
      const res = await this._pool.query(
        `SELECT p.id, p.name, u.username
         FROM playlists p
         JOIN users u ON p.owner = u.id
         LEFT JOIN collaborations c ON c.playlist_id = p.id
         WHERE p.owner=$1 OR c.user_id=$1
         GROUP BY p.id, u.username
         ORDER BY p.created_at DESC`,
        [owner]
      );
      return res.rows;
    }

    const res = await this._pool.query(
      `SELECT p.id, p.name, u.username
       FROM playlists p JOIN users u ON p.owner = u.id
       WHERE owner=$1 ORDER BY p.created_at DESC`,
      [owner]
    );
    return res.rows;
  }

  async deletePlaylist(playlistId, owner) {
    await this.verifyPlaylistOwner(playlistId, owner);
    await this._pool.query('DELETE FROM playlists WHERE id=$1', [playlistId]);
  }

  async addSongToPlaylist(playlistId, songId, userId) {
    await this.verifyPlaylistAccess(playlistId, userId);
    const s = await this._pool.query('SELECT id FROM songs WHERE id=$1', [
      songId,
    ]);
    if (!s.rowCount) throw new NotFoundError('Lagu tidak ditemukan');

    const id = `ps-${nanoid(16)}`;
    await this._pool.query(
      'INSERT INTO playlist_songs(id,playlist_id,song_id) VALUES($1,$2,$3)',
      [id, playlistId, songId]
    );

    if (this._activities)
      await this._activities.add(playlistId, songId, userId, 'add');
  }

  async getSongsInPlaylist(playlistId, userId) {
    await this.verifyPlaylistAccess(playlistId, userId);
    const p = await this._pool.query(
      `SELECT p.id, p.name, u.username
       FROM playlists p JOIN users u ON p.owner = u.id
       WHERE p.id=$1`,
      [playlistId]
    );
    if (!p.rowCount) throw new NotFoundError('Playlist tidak ditemukan');

    const s = await this._pool.query(
      `SELECT s.id, s.title, s.performer
       FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id
       WHERE ps.playlist_id=$1`,
      [playlistId]
    );

    return { ...p.rows[0], songs: s.rows };
  }

  async deleteSongFromPlaylist(playlistId, songId, userId) {
    await this.verifyPlaylistAccess(playlistId, userId);
    await this._pool.query(
      'DELETE FROM playlist_songs WHERE playlist_id=$1 AND song_id=$2',
      [playlistId, songId]
    );
    if (this._activities)
      await this._activities.add(playlistId, songId, userId, 'delete');
  }
}

module.exports = PlaylistsService;
