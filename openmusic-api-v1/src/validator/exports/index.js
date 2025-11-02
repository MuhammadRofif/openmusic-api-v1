const Joi = require('joi');
const InvariantError = require('../../exceptions/InvariantError');

const ExportValidator = {
  validateExportPayload: (payload) => {
    const schema = Joi.object({ targetEmail: Joi.string().email().required() }).required();
    const { error } = schema.validate(payload, { convert: false });
    if (error) throw new InvariantError(error.message);
  },
};

module.exports = ExportValidator;
