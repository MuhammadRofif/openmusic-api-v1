const Joi = require('joi');
const InvariantError = require('../../exceptions/InvariantError');

const UserPayloadSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
  fullname: Joi.string().required(),
});

module.exports = {
  validateUserPayload: (payload) => {
    const { error } = UserPayloadSchema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
};
