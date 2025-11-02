module.exports = (handler) => [
  {
    method: 'POST',
    path: '/albums/{id}/covers',
    handler: handler.postUploadCoverHandler,
    options: {
      auth: false,
      payload: {
        allow: ['multipart/form-data'],
        multipart: true,
        output: 'stream',
        parse: true, 
        maxBytes: 512000,
      },
    },
  },
];
