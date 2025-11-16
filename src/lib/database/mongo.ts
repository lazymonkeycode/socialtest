// lib/mongoose.ts
import mongoose from "mongoose";

const MONGODB_URI = "mongodb://localhost:27017/sock";

if (!MONGODB_URI) {
  throw new Error("⚠️ Debes definir MONGODB_URI en .env.local");
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // Esta variable global persiste entre hot reloads en desarrollo
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached = global.mongooseCache || { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectDB() {
  if (cached.conn) {
    console.log("✅ Usando conexión existente");
    return cached.conn;
  }

  if (!cached.promise) {
    console.log("⚡ Creando nueva conexión a MongoDB...");
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false })
      .then((mongoose) => {
        console.log("✅ Conectado a MongoDB!");
        return mongoose;
      })
      .catch((err) => {
        console.error("❌ Error conectando a MongoDB:", err);
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}


import "@/lib/database/schemas/message"