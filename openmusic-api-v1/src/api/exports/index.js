const routes = require('./routes');
const ExportsHandler = require('./handler');

module.exports = {
  name: 'exportsPlaylists',
  register: async (server, { playlistsService, validator, producer }) => {
    const handler = new ExportsHandler(playlistsService, validator, producer);
    server.route(routes(handler));
  },
};
