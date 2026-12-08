const success = (res, data = null, message = 'Success', status = 200) =>
  res.status(status).json({ ok: true, message, data });

const error = (res, message = 'An error occurred', status = 500, errors = null) => {
  const body = { ok: false, message };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
};

module.exports = { success, error };
