import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../src/modules/users/users.model';
import { UserLoginSchema } from '../src/modules/users/users.schema';
import { connectDB } from '../src/config/db';

async function createAdmin() {
  const input = UserLoginSchema.safeParse({
    email: process.env.LA25_ADMIN_EMAIL,
    password: process.env.LA25_ADMIN_PASSWORD,
  });
  if (!input.success || input.data.password.length < 12 || Buffer.byteLength(input.data.password) > 72) {
    throw new Error('Configurá LA25_ADMIN_EMAIL y LA25_ADMIN_PASSWORD (12 caracteres como mínimo y 72 bytes como máximo).');
  }

  try {
    await connectDB();
    const existing = await User.findOne({ email: input.data.email });
    if (existing) {
      if (existing.role !== 'owner') throw new Error('Ese correo ya pertenece a una cuenta que no es dueña.');
      console.log('La cuenta dueña ya existe.');
      return;
    }
    await User.create({ email: input.data.email, passwordHash: input.data.password, role: 'owner' });
    console.log('Cuenta dueña creada.');
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'No se pudo crear la cuenta.');
  process.exitCode = 1;
});
