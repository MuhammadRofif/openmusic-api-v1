module.exports = {
  name: 'albumLikes',
  register: async (server, { albumsService }) => {
    server.route([
      {
        method: 'POST',
        path: '/albums/{id}/likes',
        options: { auth: 'openmusic_jwt' },
        handler: async (request, h) => {
          const { id: albumId } = request.params;
          const { id: userId } = request.auth.credentials;

          await albumsService.verifyAlbumId(albumId);
          await albumsService.likeAlbum(albumId, userId);

          const res = h.response({ status: 'success', message: 'Like berhasil ditambahkan' });
          res.code(201);
          return res;
        },
      },
      {
        method: 'DELETE',
        path: '/albums/{id}/likes',
        options: { auth: 'openmusic_jwt' },
        handler: async (request) => {
          const { id: albumId } = request.params;
          const { id: userId } = request.auth.credentials;

          await albumsService.verifyAlbumId(albumId);
          await albumsService.unlikeAlbum(albumId, userId);

          return { status: 'success', message: 'Like berhasil dihapus' };
        },
      },
      {
        method: 'GET',
        path: '/albums/{id}/likes',
        options: { auth: false },
        handler: async (request, h) => {
          const { id: albumId } = request.params;
          await albumsService.verifyAlbumId(albumId);

          const { likes, source } = await albumsService.getAlbumLikes(albumId);
          const res = h.response({ status: 'success', data: { likes } });
          if (source === 'cache') res.header('X-Data-Source', 'cache');
          return res;
        },
      },
    ]);
  },
};
