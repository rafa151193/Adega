import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const diretorioAtual = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(diretorioAtual, "../../.env") });

export async function connectDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error("Variável MONGO_URI não definida no .env.");
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: "Adega" });
  console.log("Conectado ao MongoDB");
  return mongoose;
}

export default connectDatabase;