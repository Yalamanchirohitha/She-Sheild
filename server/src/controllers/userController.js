import bcrypt from 'bcryptjs';
import { User, STAFF_ROLES } from '../models/User.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function updateMyProfile(req, res, next) {
  try {
    const { name, phone, department } = req.body;
    req.user.name = name;
    req.user.phone = phone;
    req.user.department = department;
    await req.user.save();
    return res.json({ message: 'Profile updated successfully.', user: req.user.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function changeMyPassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    return res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    return next(err);
  }
}

export function getTrustedContacts(req, res) {
  return res.json({ contacts: req.user.trustedContacts || [] });
}

export async function addTrustedContact(req, res, next) {
  try {
    if (req.user.trustedContacts.length >= 5) {
      return res.status(400).json({ message: 'You can save up to 5 trusted contacts.' });
    }
    req.user.trustedContacts.push(req.body);
    await req.user.save();
    return res.status(201).json({
      message: 'Trusted contact added.',
      contacts: req.user.trustedContacts,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateTrustedContact(req, res, next) {
  try {
    const contact = req.user.trustedContacts.id(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Trusted contact not found.' });
    }
    Object.assign(contact, req.body);
    await req.user.save();
    return res.json({
      message: 'Trusted contact updated.',
      contacts: req.user.trustedContacts,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTrustedContact(req, res, next) {
  try {
    const contact = req.user.trustedContacts.id(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Trusted contact not found.' });
    }
    contact.deleteOne();
    await req.user.save();
    return res.json({
      message: 'Trusted contact removed.',
      contacts: req.user.trustedContacts,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const group = req.query.group === 'staff' ? 'staff' : 'students';
    const q = String(req.query.q || '').trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

    const filter =
      group === 'staff'
        ? { role: { $in: STAFF_ROLES } }
        : { role: 'student' };

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { department: rx }, { phone: rx }];
    }

    const [rows, total] = await Promise.all([
      User.find(filter)
        .select('name email phone department role isActive createdAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return res.json({
      rows,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAssignableStaff(_req, res, next) {
  try {
    const staff = await User.find({ role: { $in: STAFF_ROLES }, isActive: true })
      .select('name email role department')
      .sort({ name: 1 });
    return res.json({ staff });
  } catch (err) {
    return next(err);
  }
}

export async function createStaffUser(req, res, next) {
  try {
    const { name, email, phone, department, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      phone,
      department,
      passwordHash,
      role,
    });
    return res.status(201).json({
      message: `${role[0].toUpperCase()}${role.slice(1)} account created.`,
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (String(target._id) === String(req.user._id) && req.body.isActive === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    }
    if (typeof req.body.isActive === 'boolean') {
      target.isActive = req.body.isActive;
    }
    if (req.body.role && String(target._id) !== String(req.user._id)) {
      target.role = req.body.role;
    }
    await target.save();
    return res.json({ message: 'Account updated.', user: target.toJSON() });
  } catch (err) {
    return next(err);
  }
}
