const { Pool } = require('pg');
const { nanoid } = require('nanoid');

class PlaylistActivitiesService {
  constructor() { this._pool = new Pool(); }

  async add(playlistId, songId, userId, action) {
    const id = `act-${nanoid(16)}`;
    await this._pool.query(
      `INSERT INTO playlist_song_activities(id,playlist_id,song_id,user_id,action)
       VALUES($1,$2,$3,$4,$5)`,
      [id, playlistId, songId, userId, action],
    );
  }

  async get(playlistId) {
    const res = await this._pool.query(
      `SELECT u.username, s.title, a.action, a.time
       FROM playlist_song_activities a
       JOIN users u ON a.user_id = u.id
       JOIN songs s ON a.song_id = s.id
       WHERE a.playlist_id=$1
       ORDER BY a.time ASC`, [playlistId],
    );
    return res.rows;
  }
}

module.exports = PlaylistActivitiesService;
