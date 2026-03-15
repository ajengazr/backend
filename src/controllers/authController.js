import jwt from "jsonwebtoken";
import prisma from "../../prisma/prisma.js";
import argon2 from "argon2";
import { json } from "express";

const setTokenCookie = (res, user) => {
    const token = jwt.sign(
        { id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7h' }
    );

    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return token;
}

// ==================== REGISTER ====================
export const register = async (req, res) => {
    try {
        const { email, username, password } = req.body;
        if (!email?.trim() && !username?.trim() && !password?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Data Tidak Boleh Kosong."
            });
        }

        const existingUser = await prisma.users.findFirst({
            where: {
                OR: [
                    { email: email },
                    { username: username }
                ]
            }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "email atau Username sudah digunakan"
            });
        }
        console.log(req.body);
        const hashedPassword = await argon2.hash(password);

        const user = await prisma.users.create({
            data: {
                email,
                username,
                password: hashedPassword
            },
            select: { email: true, username: true }
        });
        res.status(201).json({ //201 khusus create || 200 artinya sukses
            success: true,
            message: "Data berhasil ditambahkan."
        });
    } catch (error) {
        console.log("terjadi kesalahan server: ", error);
        return res.status(500).json({
            success: false,
            message: "terjadi kesalahan server."
        });
    }
}

// ==================== LOGIN ====================
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username?.trim() || !password?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Username dan Password tidak boleh kosong."
            });
        }

        const findUser = await prisma.users.findUnique({
            where: { username }
        });

        if (!findUser) {
            return res.status(404).json({ message: "User Tidak Ditemukan." });
        }

        const validPassword = await argon2.verify(findUser.password, password);
        if (!validPassword) {
            return res.status(401).json({ message: "Password Salah." });
        }

        //==================== token cookie ====================
        setTokenCookie(res, findUser);

        return res.status(200).json({
            success: true,
            message: "Anda Berhasil Login.",
        })
    } catch (error) {
        console.error('Gagal melakukan login: ', error);
        res.status(500).json({ error: error.message });
    }
}

export const logout = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: true,
        sameSite: 'strict'
    });

    return res.json({ success: true, message: "Logout Berhasil." });
}

export const profile = async (req, res) => {
    try {
        const findUser = await prisma.users.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                email: true,
                username: true,
                createAt: true,
                updatedAt: true
            }
        });

        res.json({ success: true, data: { findUser } });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Terjadi Kesalahan Server" });
    }
}
