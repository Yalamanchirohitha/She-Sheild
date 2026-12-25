import { SafetyResource } from '../models/SafetyResource.js';

export async function listResources(_req, res, next) {
  try {
    const resources = await SafetyResource.find().sort({ createdAt: -1 });
    return res.json({ resources });
  } catch (err) {
    return next(err);
  }
}

export async function createResource(req, res, next) {
  try {
    const resource = await SafetyResource.create(req.body);
    return res.status(201).json({ message: 'Safety resource added.', resource });
  } catch (err) {
    return next(err);
  }
}

export async function updateResource(req, res, next) {
  try {
    const resource = await SafetyResource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!resource) {
      return res.status(404).json({ message: 'Safety resource not found.' });
    }
    return res.json({ message: 'Safety resource updated.', resource });
  } catch (err) {
    return next(err);
  }
}

export async function deleteResource(req, res, next) {
  try {
    const deleted = await SafetyResource.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Safety resource not found.' });
    }
    return res.json({ message: 'Safety resource deleted.' });
  } catch (err) {
    return next(err);
  }
}
