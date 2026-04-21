import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import Product from '../src/models/Product.js';

async function main(){
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB_NAME });
  const product = await Product.findOne().lean();
  console.log(product?.images);
  await mongoose.disconnect();
}

main();
