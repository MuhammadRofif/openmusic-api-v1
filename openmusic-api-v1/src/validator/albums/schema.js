const Joi = require("joi");

const currentYear = new Date().getFullYear();

const AlbumPayloadSchema = Joi.object({
  name: Joi.string().trim().min(1).required().messages({
    "string.empty": "Nama album tidak boleh kosong",
    "string.min": "Nama album minimal 1 karakter",
    "any.required": "Nama album harus diisi",
  }),
  year: Joi.number()
    .integer()
    .min(1900)
    .max(currentYear)
    .required()
    .messages({
      "number.base": "Tahun harus berupa angka",
      "number.integer": "Tahun harus berupa bilangan bulat",
      "number.min": "Tahun tidak valid",
      "number.max": `Tahun tidak boleh lebih dari ${currentYear}`,
      "any.required": "Tahun harus diisi",
    }),
}).messages({
  "object.unknown": "Atribut tidak diizinkan",
});

module.exports = { AlbumPayloadSchema };
