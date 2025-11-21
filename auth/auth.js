import express,{json} from 'express';
import jwt from 'jsonwebtoken';

const authentication = (req,res,next)=>{
    const auth = req.headers['authorization'];
    if (!auth) {
        return res.status(401).json({ message: 'Unauthorized or Token is missing' });
    }
    const token = auth.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized or Token is missing' });
    }

    try {
        const payload = jwt.verify(token,"1234" );
        req.user = payload;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Unauthorized or Token is invalid' });
    }
}

export{ authentication};