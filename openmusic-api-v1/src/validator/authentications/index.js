const Joi = require('joi');
const InvariantError = require('../../exceptions/InvariantError');

const PostAuthSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});
const PutAuthSchema = Joi.object({
  refreshToken: Joi.string().required(),
});
const DeleteAuthSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = {
  validatePostAuthenticationPayload: (payload) => {
    const { error } = PostAuthSchema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
  validatePutAuthenticationPayload: (payload) => {
    const { error } = PutAuthSchema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
  validateDeleteAuthenticationPayload: (payload) => {
    const { error } = DeleteAuthSchema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
};
