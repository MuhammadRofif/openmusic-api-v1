const pool = require("../../db/pool");
const InvariantError = require("../../exceptions/InvariantError");
const NotFoundError = require("../../exceptions/NotFoundError");
const { nanoid } = require("nanoid");

class SongsService {
  constructor() {
    this._pool = pool;
  }

  async addSong({ title, year, genre, performer, duration, albumId }) {
    const id = `song-${nanoid(16)}`;
    const q = {
      text: `INSERT INTO songs (id, title, year, genre, performer, duration, album_id, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW()) RETURNING id`,
      values: [id, title, year, genre, performer, duration, albumId || null],
    };
    const r = await this._pool.query(q);
    if (!r.rows[0]?.id) throw new InvariantError("Lagu gagal ditambahkan");
    return r.rows[0].id;
  }

  async getSongs({ title, performer } = {}) {
    const clauses = [];
    const values = [];

    if (title) {
      values.push(`%${title}%`);
      clauses.push(`LOWER(title) LIKE LOWER($${values.length})`);
    }
    if (performer) {
      values.push(`%${performer}%`);
      clauses.push(`LOWER(performer) LIKE LOWER($${values.length})`);
    }

    let text = "SELECT id, title, performer FROM songs";
    if (clauses.length) text += ` WHERE ${clauses.join(" AND ")}`;

    const r = await this._pool.query({ text, values });
    return r.rows;
  }

  async getSongById(id) {
    const r = await this._pool.query({
      text: `SELECT id, title, year, performer, genre, duration, album_id
             FROM songs WHERE id=$1`,
      values: [id],
    });
    if (!r.rowCount) throw new NotFoundError("Lagu tidak ditemukan");
    return r.rows[0];
  }

  async editSongById(id, payload) {
    const { title, year, genre, performer, duration, albumId } = payload;
    const r = await this._pool.query({
      text: `UPDATE songs SET title=$1, year=$2, genre=$3, performer=$4, duration=$5,
             album_id=$6, updated_at=NOW() WHERE id=$7 RETURNING id`,
      values: [title, year, genre, performer, duration, albumId || null, id],
    });
    if (!r.rowCount)
      throw new NotFoundError("Gagal memperbarui lagu. Id tidak ditemukan");
  }

  async deleteSongById(id) {
    const r = await this._pool.query({
      text: "DELETE FROM songs WHERE id=$1 RETURNING id",
      values: [id],
    });
    if (!r.rowCount)
      throw new NotFoundError("Lagu gagal dihapus. Id tidak ditemukan");
  }
}

module.exports = SongsService;
