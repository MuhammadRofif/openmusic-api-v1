const InvariantError = require("../../exceptions/InvariantError");
const { AlbumPayloadSchema } = require("./schema");

const AlbumsValidator = {
  validateAlbumPayload: (payload) => {
    if (!payload) {
      throw new InvariantError("Payload cannot be empty");
    }
    const { error } = AlbumPayloadSchema.validate(payload);
    if (error) throw new InvariantError(error.message);
  },
};

module.exports = AlbumsValidator;
