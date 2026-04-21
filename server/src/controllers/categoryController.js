import Category from "../models/Category.js";
import slugify from "slugify";

export const listCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const rawName = req.body.name ?? "";
    const name = rawName.trim();
    if (!name) return res.status(400).json({ message: "Name is required" });
    const slug = slugify(name, { lower: true, strict: true });
    if (!slug) return res.status(400).json({ message: "Unable to create slug for the provided name" });
    if (await Category.findOne({ slug })) {
      return res.status(400).json({ message: "Category already exists" });
    }
    const payload = { name, slug };
    if (req.body.imageUrl) {
      payload.imageUrl = req.body.imageUrl;
    }
    const category = await Category.create(payload);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    if (req.body.name) {
      const updatedName = req.body.name.trim();
      if (!updatedName) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      category.name = updatedName;
      const newSlug = slugify(updatedName, { lower: true, strict: true });
      if (!newSlug) {
        return res.status(400).json({ message: "Unable to create slug for the provided name" });
      }
      category.slug = newSlug;
    }
    if (req.body.imageUrl) {
      category.imageUrl = req.body.imageUrl;
    }
    await category.save();
    res.json(category);
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
