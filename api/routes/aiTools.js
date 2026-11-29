const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const AITool = require('../models/AITool');
const { requireAuth } = require('../middleware/auth');

// Allowed fields for AI Tool create/update — prevents mass assignment
const ALLOWED_FIELDS = ['toolId', 'name', 'category', 'desc', 'tag', 'pricing', 'isPartner', 'showInEssential', 'url', 'bannerType', 'bannerUrl'];
const VALID_PRICING = ['FREE', 'PAID', 'FREEMIUM', 'FREE TRIAL', 'FREE + PAID'];

function sanitizeToolBody(body) {
  const sanitized = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) {
      sanitized[key] = body[key];
    }
  }
  // Validate and normalize pricing
  if (sanitized.pricing) {
    const upper = String(sanitized.pricing).toUpperCase().trim();
    sanitized.pricing = VALID_PRICING.includes(upper) ? upper : 'FREEMIUM';
  }
  // Ensure booleans are actual booleans
  if (sanitized.isPartner !== undefined) sanitized.isPartner = Boolean(sanitized.isPartner);
  if (sanitized.showInEssential !== undefined) sanitized.showInEssential = Boolean(sanitized.showInEssential);
  return sanitized;
}

// Get all AI Tools (public — read-only)
router.get('/', async (req, res) => {
  try {
    const tools = await AITool.find().sort({ createdAt: -1 });
    res.json(tools);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch AI tools.' });
  }
});

// Add a new AI Tool (auth required + validated)
router.post('/', requireAuth, async (req, res) => {
  try {
    const sanitized = sanitizeToolBody(req.body);
    const tool = new AITool(sanitized);
    const newTool = await tool.save();
    res.status(201).json(newTool);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create AI tool. Check required fields.' });
  }
});

// Update an AI Tool (auth required + validated)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const sanitized = sanitizeToolBody(req.body);
    const update = { $set: sanitized };
    const options = { returnDocument: 'after', runValidators: true };
    const idFilter = mongoose.isValidObjectId(req.params.id)
      ? { _id: req.params.id }
      : { toolId: req.params.id };
    let updatedTool = await AITool.findOneAndUpdate(idFilter, update, options);

    // Seeded tools may use a string-like id, so fall back to their stable toolId.
    if (!updatedTool && sanitized.toolId) {
      updatedTool = await AITool.findOneAndUpdate(
        { toolId: sanitized.toolId },
        update,
        options,
      );
    }

    if (!updatedTool) return res.status(404).json({ message: 'Tool not found' });
    res.json(updatedTool);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update AI tool.' });
  }
});

// Delete an AI Tool (auth required)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const idFilter = mongoose.isValidObjectId(req.params.id)
      ? { _id: req.params.id }
      : { toolId: req.params.id };
    let tool = await AITool.findOneAndDelete(idFilter);
    if (!tool && req.params.id) {
      tool = await AITool.findOneAndDelete({ toolId: req.params.id });
    }
    if (!tool) return res.status(404).json({ message: 'Tool not found' });
    res.json({ message: 'Tool deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete AI tool.' });
  }
});

module.exports = router;
