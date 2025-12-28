import mongoose from 'mongoose'
export const connectDB = async()=>{
    try {
        
        await mongoose.connect(process.env.MONGODB_CONSTR)
        
        console.log(`Liên kết CSDL thành công`)
    } catch (error) {
        console.log(`Liên kết CSDL thất bại và ${error}`)
        process.exit(1);
    }
}