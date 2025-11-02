const autoBind = require('auto-bind');

class PlaylistsHandler {
  constructor(service, validator, activitiesService) {
    this._service = service;
    this._validator = validator;
    this._activities = activitiesService || null;
    autoBind(this);
  }

  async postPlaylistHandler(request, h) {
    this._validator.validatePostPlaylistPayload(request.payload);
    const { id: userId } = request.auth.credentials;
    const playlistId = await this._service.addPlaylist({ name: request.payload.name, owner: userId });
    const response = h.response({
      status: 'success',
      message: 'Playlist berhasil ditambahkan',
      data: { playlistId },
    });
    response.code(201);
    return response;
  }

  async getPlaylistsHandler(request) {
    const { id: userId } = request.auth.credentials;
    const playlists = await this._service.getPlaylists(userId);
    return { status: 'success', data: { playlists } };
  }

  async deletePlaylistHandler(request) {
    const { id: userId } = request.auth.credentials;
    const { id } = request.params;
    await this._service.deletePlaylist(id, userId);
    return { status: 'success', message: 'Playlist berhasil dihapus' };
  }

  async postSongToPlaylistHandler(request, h) {
    this._validator.validatePostPlaylistSongPayload(request.payload);
    const { id: userId } = request.auth.credentials;
    const { id: playlistId } = request.params;
    const { songId } = request.payload;
    await this._service.addSongToPlaylist(playlistId, songId, userId);
    const response = h.response({ status: 'success', message: 'Lagu berhasil ditambahkan ke playlist' });
    response.code(201);
    return response;
  }

  async getSongsFromPlaylistHandler(request) {
    const { id: userId } = request.auth.credentials;
    const { id: playlistId } = request.params;
    const playlist = await this._service.getSongsInPlaylist(playlistId, userId);
    return { status: 'success', data: { playlist } };
  }

  async deleteSongFromPlaylistHandler(request) {
    this._validator.validatePostPlaylistSongPayload(request.payload);
    const { id: userId } = request.auth.credentials;
    const { id: playlistId } = request.params;
    const { songId } = request.payload;
    await this._service.deleteSongFromPlaylist(playlistId, songId, userId);
    return { status: 'success', message: 'Lagu berhasil dihapus dari playlist' };
  }

  async getActivitiesHandler(request) { // opsional
    const { id: userId } = request.auth.credentials;
    const { id: playlistId } = request.params;
    await this._service.verifyPlaylistAccess(playlistId, userId);
    const activities = await this._activities.get(playlistId);
    return { status: 'success', data: { playlistId, activities } };
  }
}

module.exports = PlaylistsHandler;
