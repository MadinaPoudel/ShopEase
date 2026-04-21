import Conversation from "../models/Conversation.js";
import { getIO } from "../socket/io.js";

export const listConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id }).sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (err) {
    next(err);
  }
};

export const getConversationMessages = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  } catch (err) {
    next(err);
  }
};

export const createConversation = async (req, res, next) => {
  try {
    const { participantId } = req.body;
    if (!participantId) return res.status(400).json({ message: "Participant required" });
    const existing = await Conversation.findOne({
      participants: { $all: [req.user._id, participantId] },
    });
    if (existing) return res.json(existing);
    const conversation = await Conversation.create({
      participants: [req.user._id, participantId],
    });
    const io = getIO();
    io?.to(participantId.toString()).emit("conversation:new", conversation);
    res.status(201).json(conversation);
  } catch (err) {
    next(err);
  }
};
