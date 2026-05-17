import express from 'express'
import path from 'path';
import adminRoutes from "./routes/admin/index.route";
import clientRoutes from "./routes/client/index.route";

const app = express()
const port = 3000

// Thiết lập thư mục views và view engine Pug
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// Thiết lập file tĩnh
app.use(express.static(path.join(__dirname, 'public')));

app.use("/admin", adminRoutes);
app.use("/", clientRoutes);

app.listen(port, () => {
  console.log(`Đang chạy ở cổng ${port}`)
})