import jwt from "jsonwebtoken";

export const checkAuth = async (req,res,next)=>{
    try {
        
        const token = req.headers.authorization?.split(" ")[1];

        if(!token){
            return res.status(401).json({
                message:"No token is provided"
            })
        };

        const decodedUser = jwt.verify(token, process.env.JWT_TOKEN);

        req.user = decodedUser;

        next();

    } catch (error) {
        console.error("Auth error:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}