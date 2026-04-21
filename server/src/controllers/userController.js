import User from "../models/User.js";

export const getProfile = (req, res) => {
  res.json(req.user);
};

export const updateProfile = async (req, res, next) => {
  try {
    const updates = {
      name: req.body.name ?? req.user.name,
      phone: req.body.phone ?? req.user.phone,
      avatarUrl: req.body.avatarUrl ?? req.user.avatarUrl,
    };
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses.push({ ...req.body });
    await user.save();
    res.status(201).json(user.addresses);
  } catch (err) {
    next(err);
  }
};

export const updateAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const idx = user.addresses.findIndex((addr) => addr._id.equals(req.params.addressId));
    if (idx === -1) return res.status(404).json({ message: "Address not found" });
    Object.assign(user.addresses[idx], req.body);
    if (req.body.isDefault) {
      user.addresses.forEach((addr, index) => {
        if (index !== idx) addr.isDefault = false;
      });
    }
    await user.save();
    res.json(user.addresses[idx]);
  } catch (err) {
    next(err);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((addr) => !addr._id.equals(req.params.addressId));
    await user.save();
    res.json({ message: "Address deleted" });
  } catch (err) {
    next(err);
  }
};
