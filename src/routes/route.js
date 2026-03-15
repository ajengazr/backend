import express from "express";
import { login, register } from "../controllers/authController.js";
import { createMhs, getAllMhs, getMhsById, updateMhs, deleteMhs } from "../controllers/crudController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// endpoint di sini
router.post("/register", register);
router.post("/login", login);

// CRUD Mahasiswa (dilindungi token)
router.post("/mahasiswa", verifyToken, createMhs);
router.get("/mahasiswa", verifyToken, getAllMhs);
router.get("/mahasiswa/:id", verifyToken, getMhsById);
router.put("/mahasiswa/:id", verifyToken, updateMhs);
router.delete("/mahasiswa/:id", verifyToken, deleteMhs);

// router.post("/logout", logout);


export default router;