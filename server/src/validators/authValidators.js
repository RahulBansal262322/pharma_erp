const Joi = require('joi');

const registerSchema = Joi.object({
  tenantName: Joi.string().min(2).max(255).required(),
  tenantSlug: Joi.string().min(2).max(100).pattern(/^[a-z0-9-]+$/).required()
    .messages({ 'string.pattern.base': 'Slug must contain only lowercase letters, numbers, and hyphens' }),
  adminEmail: Joi.string().email().required(),
  adminPassword: Joi.string().min(8).max(128).required(),
  adminFirstName: Joi.string().min(1).max(100).required(),
  adminLastName: Joi.string().min(1).max(100).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  tenantSlug: Joi.string().required(),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
});

module.exports = { registerSchema, loginSchema, changePasswordSchema };
