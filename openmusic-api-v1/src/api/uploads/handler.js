const autoBind = require('auto-bind');

class UploadsHandler {
  constructor(albumsService, storageService, validator) {
    this._albums = albumsService;
    this._storage = storageService;
    this._validator = validator;
    autoBind(this);
  }

  async postUploadCoverHandler(request, h) {
    const { id } = request.params;
    const { cover } = request.payload;

    this._validator.validateImageHeaders(cover.hapi.headers);

    const filename = await this._storage.writeFile(cover, cover.hapi);
    const base = `${request.server.info.uri}/static/covers`;
    const coverUrl = `${base}/${filename}`;

    await this._albums.updateCover(id, coverUrl);

    const response = h.response({
      status: 'success',
      message: 'Sampul berhasil diunggah',
    });
    response.code(201);
    return response;
  }
}

module.exports = UploadsHandler;
