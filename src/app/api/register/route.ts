
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/src/lib/prisma";


export async function POST(req: Request) {
    try {
        console.log("1. API REGISTER DIPANGGIL");

        const { name, email, password } = await req.json();
        console.log("2. DATA DITERIMA:", { name, email });

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "Semua data wajib diisi" },
                { status: 400 }
            );
        }

        console.log("3. CEK EMAIL");

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        console.log("4. HASIL CEK EMAIL:", existingUser);

        if (existingUser) {
            return NextResponse.json(
                { error: "Email sudah terdaftar" },
                { status: 409 }
            );
        }

        console.log("5. HASH PASSWORD");

        const hashedPassword = await hash(password, 10);

        console.log("6. SIMPAN USER");

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        console.log("7. USER BERHASIL DIBUAT:", user.id);

        return NextResponse.json(
            { message: "Registrasi berhasil!", userId: user.id },
            { status: 201 }
        );
    } catch (err) {
        console.error("REGISTER ERROR LENGKAP:", err);

        return NextResponse.json(
            { error: "Gagal memproses pendaftaran" },
            { status: 500 }
        );
    }
}
