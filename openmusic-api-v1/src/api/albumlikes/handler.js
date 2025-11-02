const autoBind = require('auto-bind');
const InvariantError = require('../../exceptions/InvariantError');

class AlbumLikesHandler {
  constructor(albumsService) {
    this._albums = albumsService;
    autoBind(this);
  }

  async postLike(request, h) {
    const { id: albumId } = request.params;
    const { id: userId } = request.auth.credentials;
    try {
      await this._albums.likeAlbum(albumId, userId);
    } catch (e) {
      if (e.message && e.message.includes('duplicate key')) {
        throw new InvariantError('Anda sudah menyukai album ini'); // 400
      }
      throw e;
    }
    return { status: 'success', message: 'Berhasil menyukai album' };
  }

  async deleteLike(request, h) {
    const { id: albumId } = request.params;
    const { id: userId } = request.auth.credentials;
    await this._albums.unlikeAlbum(albumId, userId);
    return { status: 'success', message: 'Batal menyukai album' };
  }

  async getLikes(request, h) {
    const { id: albumId } = request.params;
    const { count, source } = await this._albums.getAlbumLikes(albumId);
    const res = h.response({ status: 'success', data: { likes: count } });
    if (source === 'cache') res.header('X-Data-Source', 'cache');
    return res;
  }
}

module.exports = AlbumLikesHandler;
