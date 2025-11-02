const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const AuthenticationError = require('../../exceptions/AuthenticationError');

class UsersService {
  constructor() {
    this._pool = new Pool();
  }

  async verifyNewUsername(username) {
    const res = await this._pool.query(
      'SELECT id FROM users WHERE username=$1',
      [username]
    );
    if (res.rowCount) throw new InvariantError('Username sudah digunakan');
  }

  async addUser({ username, password, fullname }) {
    await this.verifyNewUsername(username);
    const id = `user-${nanoid(16)}`;
    const hashed = await bcrypt.hash(password, 10);
    const q = {
      text: 'INSERT INTO users (id, username, password, fullname) VALUES ($1,$2,$3,$4) RETURNING id',
      values: [id, username, hashed, fullname],
    };
    const res = await this._pool.query(q);
    return res.rows[0].id;
  }

  async getPasswordByUsername(username) {
    const res = await this._pool.query(
      'SELECT id, password FROM users WHERE username=$1',
      [username]
    );
    if (!res.rowCount)
      throw new AuthenticationError('Kredensial yang Anda berikan salah');
    return res.rows[0];
  }

  async getUserById(id) {
    const res = await this._pool.query(
      'SELECT id, username, fullname FROM users WHERE id=$1',
      [id]
    );
    if (!res.rowCount) throw new NotFoundError('User tidak ditemukan');
    return res.rows[0];
  }

  async verifyUserExists(userId) {
    const result = await this._pool.query({
      text: 'SELECT id FROM users WHERE id = $1',
      values: [userId],
    });

    if (!result.rowCount) throw new NotFoundError('User tidak ditemukan');
  }
}

module.exports = UsersService;
