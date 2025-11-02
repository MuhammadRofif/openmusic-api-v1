const InvariantError = require('../../exceptions/InvariantError');

module.exports = {
  name: 'uploads',
  register: async (server, { albumsService, storageService, validator }) => {
    server.route({
      method: 'POST',
      path: '/albums/{id}/covers',
      options: {
        auth: false,
        payload: {
          allow: 'multipart/form-data', 
          multipart: true,
          parse: true,
          output: 'stream',
          maxBytes: 512 * 1024,
        },
      },
      handler: async (request, h) => {
        const { id } = request.params;
        await albumsService.verifyAlbumId(id);

        const { cover } = request.payload; 
        if (!cover || !cover.hapi) throw new InvariantError('Berkas tidak ditemukan');

        validator.validateImageHeaders(cover.hapi.headers);

        const filename = await storageService.writeFile(cover, cover.hapi);
        await albumsService.updateCover(id, filename);

        const response = h.response({ status: 'success', message: 'Sampul berhasil diunggah' });
        response.code(201);
        return response;
      },
    });
  },
};
