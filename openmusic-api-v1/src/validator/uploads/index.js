const InvariantError = require('../../exceptions/InvariantError');

const UploadsValidator = {
  validateImageHeaders: (headers) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowed.includes(headers['content-type'])) {
      throw new InvariantError('Tipe konten harus berupa gambar');
    }
  },
};
module.exports = UploadsValidator;
