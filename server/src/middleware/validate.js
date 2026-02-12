const { error } = require('../utils/responseHelper');

function validate(schema) {
  return (req, res, next) => {
    const { error: validationError } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (validationError) {
      const details = validationError.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      return error(res, 'Validation failed', 400, 'VALIDATION_ERROR', details);
    }

    next();
  };
}

module.exports = validate;
