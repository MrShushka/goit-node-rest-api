import Joi from "joi";

const createContactSchema = Joi.object({
  name: Joi.string().min(1).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(1).required(),
});

const updateContactSchema = Joi.object({
  name: Joi.string().min(1),
  email: Joi.string().email(),
  phone: Joi.string().min(1),
}).min(1); // принаймні одне поле

export { createContactSchema, updateContactSchema };
