const autoBind = require('auto-bind');
const bcrypt = require('bcrypt');
const TokenManager = require('../../tokenize/TokenManager');

class AuthenticationsHandler {
  constructor(usersService, authenticationsService, validator) {
    this._users = usersService;
    this._auths = authenticationsService;
    this._validator = validator;
    autoBind(this);
  }

  async postAuthenticationHandler(request, h) {
    this._validator.validatePostAuthenticationPayload(request.payload);
    const { username, password } = request.payload;

    const { id: userId, password: hashed } = await this._users.getPasswordByUsername(username);
    const match = await bcrypt.compare(password, hashed);
    if (!match) throw new (require('../../exceptions/AuthenticationError'))('Kredensial yang Anda berikan salah');

    const accessToken = TokenManager.generateAccessToken({ userId });
    const refreshToken = TokenManager.generateRefreshToken({ userId });

    await this._auths.addRefreshToken(refreshToken);

    const response = h.response({
      status: 'success',
      message: 'Authentication berhasil ditambahkan',
      data: { accessToken, refreshToken },
    });
    response.code(201);
    return response;
  }

  async putAuthenticationHandler(request, h) {
    this._validator.validatePutAuthenticationPayload(request.payload);
    const { refreshToken } = request.payload;

    await this._auths.verifyRefreshToken(refreshToken);
    const { userId } = TokenManager.verifyRefreshToken(refreshToken);

    const accessToken = TokenManager.generateAccessToken({ userId });

    return {
      status: 'success',
      message: 'Access token berhasil diperbarui',
      data: { accessToken },
    };
  }

  async deleteAuthenticationHandler(request, h) {
    this._validator.validateDeleteAuthenticationPayload(request.payload);
    const { refreshToken } = request.payload;

    await this._auths.verifyRefreshToken(refreshToken);
    await this._auths.deleteRefreshToken(refreshToken);

    return { status: 'success', message: 'Refresh token berhasil dihapus' };
  }
}

module.exports = AuthenticationsHandler;
