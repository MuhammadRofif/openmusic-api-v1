const autoBind = require('auto-bind');
const AuthorizationError = require('../../exceptions/AuthorizationError');

class ExportsHandler {
  constructor(playlistsService, exportValidator, producer) {
    this._playlists = playlistsService;
    this._validator = exportValidator;
    this._producer = producer;
    autoBind(this);
  }

  async postExportPlaylistHandler(request, h) {
    const { playlistId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._playlists.verifyPlaylistOwner(playlistId, credentialId);

    this._validator.validateExportPayload(request.payload);
    const { targetEmail } = request.payload;

    await this._producer.sendExportPlaylistMessage(
      'export:playlists',
      JSON.stringify({ playlistId, targetEmail })
    );

    const response = h.response({
      status: 'success',
      message: 'Permintaan Anda sedang kami proses',
    });
    response.code(201);
    return response;
  }
}

module.exports = ExportsHandler;
