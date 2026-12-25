import { EmergencyContact } from '../models/EmergencyContact.js';

export async function listContacts(_req, res, next) {
  try {
    const contacts = await EmergencyContact.find().sort({ department: 1, name: 1 });
    return res.json({ contacts });
  } catch (err) {
    return next(err);
  }
}

export async function createContact(req, res, next) {
  try {
    const contact = await EmergencyContact.create(req.body);
    return res.status(201).json({ message: 'Emergency contact added.', contact });
  } catch (err) {
    return next(err);
  }
}

export async function updateContact(req, res, next) {
  try {
    const contact = await EmergencyContact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!contact) {
      return res.status(404).json({ message: 'Emergency contact not found.' });
    }
    return res.json({ message: 'Emergency contact updated.', contact });
  } catch (err) {
    return next(err);
  }
}

export async function deleteContact(req, res, next) {
  try {
    const deleted = await EmergencyContact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Emergency contact not found.' });
    }
    return res.json({ message: 'Emergency contact deleted.' });
  } catch (err) {
    return next(err);
  }
}
