import jwt from "jsonwebtoken";
import prisma from "../../prisma/prisma.js"

export const verifyToken = async (req, res, next) => {
    try {
        let token;

        if(req.cookies?.token){
            token = req.cookies.token;
        }

        if(!token){
            return res.status(401).json({
                success: false,
                message: "Akses ditolak, Silahkan login terlebih dahulu."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await prisma.users.findUnique({
            where: {id: decoded.id},
            select: {id: true, username: true}
        });

        req.user = user;
        next();
    } catch (error) {
        if(error.name === 'TokenExpiredError'){
            return res.status(401).json({
                success: false,
                message: "Sesi Telah Berakhir, Silahkan Kembali Lagi."
            });
        }

        return res.status(403).json({
            success: false,
            message: "Token tidak valid."
        });
    }
}