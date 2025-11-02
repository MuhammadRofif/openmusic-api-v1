module.exports = (handler) => ([
  { method: 'POST', path: '/albums/{id}/likes', options: { auth: 'openmusic_jwt', handler: handler.postLike } },
  { method: 'DELETE', path: '/albums/{id}/likes', options: { auth: 'openmusic_jwt', handler: handler.deleteLike } },
  { method: 'GET', path: '/albums/{id}/likes', options: { auth: false, handler: handler.getLikes } },
]);
