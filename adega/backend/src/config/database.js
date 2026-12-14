import mongoose from "mongoose";

export async function conectarBanco(){
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log("conectado ao MongoDB com sucesso.")
    }catch(erro){
        console.log("erro ao conectar ao MongoDB",erro.message)
        process.exit(1)

    }
}