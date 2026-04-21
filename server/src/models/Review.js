import mongoose from " mongoose\;

const reviewSchema = new mongoose.Schema(
 {
 productId: { type: mongoose.Schema.Types.ObjectId, ref: \Product\ },
 userId: { type: mongoose.Schema.Types.ObjectId, ref: \User\ },
 orderId: { type: mongoose.Schema.Types.ObjectId, ref: \Order\ },
 rating: { type: Number, min: 1, max: 5 },
 comment: String,
 },
 { timestamps: true }
);

export default mongoose.models.Review || mongoose.model(\Review\, reviewSchema);
