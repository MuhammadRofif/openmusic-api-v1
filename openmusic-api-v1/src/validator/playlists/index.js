const Joi = require('joi');
const InvariantError = require('../../exceptions/InvariantError');

const PostPlaylistSchema = Joi.object({ name: Joi.string().required() });
const PostPlaylistSongSchema = Joi.object({ songId: Joi.string().required() });

module.exports = {
  validatePostPlaylistPayload: (payload) => {
    const { error } = PostPlaylistSchema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
  validatePostPlaylistSongPayload: (payload) => {
    const { error } = PostPlaylistSongSchema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
};
