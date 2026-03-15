import prisma from "../../prisma/prisma.js";

// ==================== CREATE ====================
export const createMhs = async (req, res) => {
  try {
    const { name, nim, jurusan, ipk, isActive } = req.body;

    // Validasi input
    if (!name || !nim || !jurusan || ipk === undefined || ipk === null) {
      return res.status(400).json({
        success: false,
        message: "Field name, nim, jurusan, dan ipk wajib diisi",
      });
    }

    // Validasi IPK harus angka
    const ipkValue = Number(ipk);
    if (isNaN(ipkValue)) {
      return res.status(400).json({
        success: false,
        message: "IPK harus berupa angka",
      });
    }

    // Cek apakah NIM sudah ada (unik)
    const existing = await prisma.mhs_tb.findUnique({
      where: { nim },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `NIM ${nim} sudah terdaftar`,
      });
    }

    const newMhs = await prisma.mhs_tb.create({
      data: {
        name,
        nim,
        jurusan,
        ipk: ipkValue,
        isActive: isActive !== undefined ? Boolean(isActive) : true, // default true
      },
    });

    return res.status(201).json({
      success: true,
      message: "Mahasiswa berhasil ditambahkan",
      data: newMhs,
    });
  } catch (error) {
    console.error("Error create mahasiswa:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan data",
      error: error.message,
    });
  }
};

// ==================== READ ALL ====================
export const getAllMhs = async (req, res) => {
  try {
    const mahasiswas = await prisma.mhs_tb.findMany({
      orderBy: { id: "asc" },
    });

    return res.json({
      success: true,
      total: mahasiswas.length,
      data: mahasiswas,
    });
  } catch (error) {
    console.error("Error get all mahasiswa:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data mahasiswa",
      error: error.message,
    });
  }
};

// ==================== READ ONE ====================
export const getMhsById = async (req, res) => {
  try {
    const { id } = req.params;
    const mhsId = Number(id);

    if (isNaN(mhsId)) {
      return res.status(400).json({
        success: false,
        message: "ID harus berupa angka",
      });
    }

    const mahasiswa = await prisma.mhs_tb.findUnique({
      where: { id: mhsId },
    });

    if (!mahasiswa) {
      return res.status(404).json({
        success: false,
        message: `Mahasiswa dengan ID ${id} tidak ditemukan`,
      });
    }

    return res.json({
      success: true,
      data: mahasiswa,
    });
  } catch (error) {
    console.error("Error get mahasiswa by id:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data mahasiswa",
      error: error.message,
    });
  }
};

// ==================== UPDATE ====================
export const updateMhs = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nim, jurusan, ipk, isActive } = req.body;
    const mhsId = Number(id);

    if (isNaN(mhsId)) {
      return res.status(400).json({
        success: false,
        message: "ID harus berupa angka",
      });
    }

    // Cek apakah data ada
    const existing = await prisma.mhs_tb.findUnique({
      where: { id: mhsId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Mahasiswa dengan ID ${id} tidak ditemukan`,
      });
    }

    // Jika nim diubah, cek duplikasi
    if (nim && nim !== existing.nim) {
      const nimExists = await prisma.mhs_tb.findUnique({
        where: { nim },
      });
      if (nimExists) {
        return res.status(409).json({
          success: false,
          message: `NIM ${nim} sudah digunakan oleh mahasiswa lain`,
        });
      }
    }

    // Siapkan data update
    const updateData = {
      name: name ?? existing.name,
      nim: nim ?? existing.nim,
      jurusan: jurusan ?? existing.jurusan,
      isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
    };

    // Handle IPK update logic specifically
    if (ipk !== undefined && ipk !== null) {
      const ipkValue = Number(ipk);
      if (isNaN(ipkValue)) {
        return res.status(400).json({
          success: false,
          message: "IPK harus berupa angka",
        });
      }
      updateData.ipk = ipkValue;
    }

    const updatedMhs = await prisma.mhs_tb.update({
      where: { id: mhsId },
      data: updateData,
    });

    return res.json({
      success: true,
      message: "Data mahasiswa berhasil diperbarui",
      data: updatedMhs,
    });
  } catch (error) {
    console.error("Error update mahasiswa:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui data",
      error: error.message,
    });
  }
};

// ==================== DELETE ====================
export const deleteMhs = async (req, res) => {
  try {
    const { id } = req.params;
    const mhsId = Number(id);

    if (isNaN(mhsId)) {
      return res.status(400).json({
        success: false,
        message: "ID harus berupa angka",
      });
    }

    const existing = await prisma.mhs_tb.findUnique({
      where: { id: mhsId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa tidak ditemukan",
      });
    }

    await prisma.mhs_tb.delete({
      where: { id: mhsId },
    });

    return res.json({
      success: true,
      message: `Mahasiswa ${existing.name} (${existing.nim}) berhasil dihapus`,
    });
  } catch (error) {
    console.error("Error delete mahasiswa:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal menghapus data",
      error: error.message,
    });
  }
};
