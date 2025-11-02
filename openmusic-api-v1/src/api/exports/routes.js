module.exports = (handler) => ([
  { method: 'POST', path: '/export/playlists/{playlistId}', options: { auth: 'openmusic_jwt', handler: handler.postExportPlaylistHandler } },
]);
