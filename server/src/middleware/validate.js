/**
 * Runs a Zod schema against req.body (or req.query) and replaces it with the
 * parsed, trimmed, type-coerced result. Unknown keys are stripped, so clients
 * can't sneak in fields like `organization` or `registeredCount`.
 * A ZodError is turned into a 400 by the error handler.
 */
export const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const parsed = schema.parse(req[source] ?? {});
    // Express 5 makes req.query read-only, so parsed queries go on req.validated.
    if (source === 'query') req.validated = parsed;
    else req[source] = parsed;
    next();
  };
