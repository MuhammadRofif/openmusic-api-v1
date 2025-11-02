require('dotenv').config();

const path = require('path');
const Hapi = require('@hapi/hapi');
const Jwt = require('@hapi/jwt');
const Inert = require('@hapi/inert');

const albums = require('./api/albums');
const songs = require('./api/songs');
const users = require('./api/users');
const authentications = require('./api/authentications');
const playlists = require('./api/playlists');
const collaborations = require('./api/collaborations');

const uploads = require('./api/uploads');
const albumLikes = require('./api/albumlikes');
const exportsPlaylists = require('./api/exports');

const AlbumsService = require('./services/pg/AlbumsService');
const SongsService = require('./services/pg/SongsService');
const UsersService = require('./services/pg/UsersService');
const AuthenticationsService = require('./services/pg/AuthenticationsService');
const PlaylistsService = require('./services/pg/PlaylistsService');
const CollaborationsService = require('./services/pg/CollaborationsService');
const PlaylistActivitiesService = require('./services/pg/PlaylistActivitiesService');

const StorageService = require('./services/storage/StorageService');
const CacheService = require('./services/redis/CacheService');
const ProducerService = require('./services/rabbitmq/ProducerService');

const AlbumsValidator = require('./validator/albums');
const SongsValidator = require('./validator/songs');
const UsersValidator = require('./validator/users');
const AuthValidator = require('./validator/authentications');
const PlaylistsValidator = require('./validator/playlists');
const CollabValidator = require('./validator/collaborations');
const UploadsValidator = require('./validator/uploads');
const ExportValidator = require('./validator/exports');

const ClientError = require('./exceptions/ClientError');
const pool = require('./db/pool');

const init = async () => {
  try {
    await pool.query('SELECT NOW()');
    console.log('✅ Database connected');
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }

  const cacheService = new CacheService();
  const albumsService = new AlbumsService(cacheService);
  const songsService = new SongsService();
  const usersService = new UsersService();
  const authenticationsService = new AuthenticationsService();
  const collaborationsService = new CollaborationsService();
  const activitiesService = new PlaylistActivitiesService();
  const playlistsService = new PlaylistsService(collaborationsService, activitiesService);
  const storageService = new StorageService(path.resolve(__dirname, './uploads/covers'));

  const server = Hapi.server({
    port: process.env.PORT,
    host: process.env.HOST,
    routes: {
      cors: { origin: ['*'] },
      files: { relativeTo: path.join(__dirname, './uploads') },
    },
  });

  await server.register([Jwt, Inert]);

  server.auth.strategy('openmusic_jwt', 'jwt', {
    keys: process.env.ACCESS_TOKEN_KEY,
    verify: { aud: false, iss: false, sub: false, maxAgeSec: +process.env.ACCESS_TOKEN_AGE },
    validate: (artifacts) => ({
      isValid: true,
      credentials: {
        id: artifacts.decoded.payload.id ?? artifacts.decoded.payload.userId,
      },
    }),
  });

  server.route({
    method: 'GET',
    path: '/upload/{param*}',
    handler: { directory: { path: path.join(__dirname, './uploads') } },
    options: { auth: false },
  });
  server.route({
    method: 'GET',
    path: '/static/{param*}',
    handler: { directory: { path: path.join(__dirname, './uploads') } },
    options: { auth: false },
  });

  server.ext('onPreResponse', (request, h) => {
    const { response } = request;
    if (!(response instanceof Error)) return h.continue;

    if (response instanceof ClientError) {
      return h.response({ status: 'fail', message: response.message }).code(response.statusCode);
    }
    if (response.isJoi) {
      return h.response({ status: 'fail', message: response.details[0].message }).code(400);
    }
    if (response.isBoom) {
      return h
        .response({ status: 'fail', message: response.output.payload.message })
        .code(response.output.statusCode);
    }
    console.error('Server error:', response);
    return h
      .response({ status: 'error', message: 'Maaf, terjadi kegagalan pada server kami.' })
      .code(500);
  });

  await server.register([
    { plugin: albums, options: { service: albumsService, validator: AlbumsValidator } },
    { plugin: songs, options: { service: songsService, validator: SongsValidator } },
    { plugin: users, options: { service: usersService, validator: UsersValidator } },
    { plugin: authentications, options: { usersService, authenticationsService, validator: AuthValidator } },
    { plugin: playlists, options: { service: playlistsService, validator: PlaylistsValidator, activitiesService } },
    { plugin: collaborations, options: { collaborationsService, playlistsService, usersService, validator: CollabValidator } },
    { plugin: uploads, options: { albumsService, storageService, validator: UploadsValidator } },
    { plugin: albumLikes, options: { albumsService } },
    { plugin: exportsPlaylists, options: { playlistsService, validator: ExportValidator, producer: ProducerService } },
  ]);

  await server.start();
  console.log(`✅ Server berjalan pada ${server.info.uri}`);
};

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
  process.exit(1);
});

init();
