import jwt from "jsonwebtoken"

export function autenticarToken(req,res,next){
    const authHeader = req.headers.authorization
    
    if(!authHeader || ! authHeader.startsWith("Bearer")){
        return res.status(401).send({erro:"Token não fornecido."})
    }
    const token = authHeader.split(" ")[1]

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        req.usuarioId = decoded.usuarioId
        next()
    }catch{
        return res.status(401).send({erro:"Token invalido ou expirado."})

    }
}