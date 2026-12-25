import { deleteUploadedFile } from '../services/storageService.js';

export function validate(schema, source = 'body') {
  return async (req, res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      if (Array.isArray(req.files)) {
        await Promise.all(req.files.map((f) => deleteUploadedFile(f.filename)));
      } else if (req.file) {
        await deleteUploadedFile(req.file.filename);
      }
      const errors = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return res.status(400).json({
        message: errors[0]?.message || 'Invalid request data.',
        errors,
      });
    }
    req[source] = parsed.data;
    return next();
  };
}
