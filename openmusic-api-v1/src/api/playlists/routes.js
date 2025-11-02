module.exports = (handler) => ([
  { method: 'POST', path: '/playlists', handler: (r, h) => handler.postPlaylistHandler(r, h), options: { auth: 'openmusic_jwt' } },
  { method: 'GET', path: '/playlists', handler: (r, h) => handler.getPlaylistsHandler(r, h), options: { auth: 'openmusic_jwt' } },
  { method: 'DELETE', path: '/playlists/{id}', handler: (r, h) => handler.deletePlaylistHandler(r, h), options: { auth: 'openmusic_jwt' } },

  { method: 'POST', path: '/playlists/{id}/songs', handler: (r, h) => handler.postSongToPlaylistHandler(r, h), options: { auth: 'openmusic_jwt' } },
  { method: 'GET', path: '/playlists/{id}/songs', handler: (r, h) => handler.getSongsFromPlaylistHandler(r, h), options: { auth: 'openmusic_jwt' } },
  { method: 'DELETE', path: '/playlists/{id}/songs', handler: (r, h) => handler.deleteSongFromPlaylistHandler(r, h), options: { auth: 'openmusic_jwt' } },

  { method: 'GET', path: '/playlists/{id}/activities', handler: (r, h) => handler.getActivitiesHandler(r, h), options: { auth: 'openmusic_jwt' } }, // opsional
]);
