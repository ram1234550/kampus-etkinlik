import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique + lowercase: "Ayse@X.com" ile "ayse@x.com" aynı hesap sayılır
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Düz parola asla yazılmaz; alanın adı içinde hash olduğunu söyler
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      // Her res.json'da passwordHash ve __v kendiliğinden gizlenir
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const User = mongoose.model("User", userSchema);
