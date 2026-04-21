import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import { getIO } from "../socket/io.js";

export const listMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.query;
    if (!conversationId) return res.status(400).json({ message: "conversationId required" });
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(404).json({ message: "Not found" });
    }
    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    next(err);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, receiverId, text } = req.body;
    if (!receiverId || !text) return res.status(400).json({ message: "receiverId and text required" });
    let conversation = null;
    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
    }
    if (!conversation) {
      conversation = await Conversation.findOne({
        participants: { $all: [req.user._id, receiverId] },
      });
    }
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, receiverId],
      });
    }
    const message = await Message.create({
      conversationId: conversation._id,
      senderId: req.user._id,
      receiverId,
      text,
    });
    conversation.lastMessage = text;
    await conversation.save();
    const io = getIO();
    io?.to(conversation._id.toString()).emit("message:new", message);
    io?.to(receiverId.toString()).emit("notification", {
      type: "message",
      conversationId: conversation._id,
      text,
    });
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
};
