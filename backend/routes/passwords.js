import express from "express";
import Password from "../models/Password.js";
import { ensureAuthenticated } from "../middleware/auth.js";
import { encrypt, decrypt } from "../utils/encrypt.js";

const router = express.Router();

/**
 * GET all passwords for the logged-in user
 * - Decrypts before sending to frontend
 * - Always use HTTPS in production
 */
router.get("/", ensureAuthenticated, async (req, res) => {
  try {
    const docs = await Password.find({ user: req.user._id }).sort({ createdAt: -1 });
    const entries = docs.map((d) => ({
      _id: d._id,
      website: d.website,
      username: d.username,
      password: decrypt(d.passwordEncrypted, d.nonce, process.env.MASTER_KEY),
    }));
    res.json(entries);
  } catch (err) {
    console.error("Error fetching passwords:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST a new password
 * - Encrypts password before saving
 */
router.post("/", ensureAuthenticated, async (req, res) => {
  try {
    const { website, username, password } = req.body;
    if (!website || !username || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const { ciphertext, nonce } = encrypt(password, process.env.MASTER_KEY);
    const doc = await Password.create({
      user: req.user._id,
      website,
      username,
      passwordEncrypted: ciphertext,
      nonce,
    });

    res.status(201).json({ _id: doc._id });
  } catch (err) {
    console.error("Error adding password:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT (update) an existing password
 * - Encrypts new password before updating
 */
router.put("/:id", ensureAuthenticated, async (req, res) => {
  try {
    const { website, username, password } = req.body;
    if (!website || !username || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const { ciphertext, nonce } = encrypt(password, process.env.MASTER_KEY);
    const updated = await Password.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        website,
        username,
        passwordEncrypted: ciphertext,
        nonce,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Password not found" });
    }

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Error updating password:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE a password entry
 * - Uses model's reusable deleteByUserAndId() method
 */
router.delete("/:id", ensureAuthenticated, async (req, res) => {
  try {
    const deleted = await Password.deleteByUserAndId(req.user._id, req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("Error deleting password:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
