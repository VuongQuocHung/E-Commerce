import express from 'express'
import path from 'path';

import dotenv from 'dotenv'
dotenv.config(); // load biến môi trường từ .env

import adminRoutes from "./routes/admin/index.route";
import clientRoutes from "./routes/client/index.route";
import { pathAdmin, domainCDN } from './configs/variable.config';
import { connectDB } from './configs/database.config';

const app = express()
const port = 3000

// Kết nối DATABASE
connectDB();

// Thiết lập thư mục views và view engine Pug
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// Cho phép FE gửi dữ liệu cho BE ở dạng JSON 
app.use(express.json());

// Thiết lập file tĩnh
app.use(express.static(path.join(__dirname, 'public')));

// Tạo biến toàn cục trong file PUG
app.locals.pathAdmin = pathAdmin
app.locals.domainCDN = domainCDN
app.locals.tinyMceApiKey = process.env.API_KEY_TinyMCE; 

app.use(`/${pathAdmin}`, adminRoutes)
app.use("/", clientRoutes);

app.listen(port, () => {
  console.log(`Đang chạy ở cổng ${port}`)
})