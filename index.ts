import express, { Request, Response } from 'express'
import path from 'path/win32';

const app = express()
const port = 3000

// Thiết lập thư mục views và view engine Pug
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// Thiết lập file tĩnh
app.use(express.static(path.join(__dirname, 'public')));

app.get("/admin/dashboard", (req : Request, res : Response) => {
  res.render("admin/pages/dashboard", {
    pageTitle: "Tổng quan"
  });
});

app.get("/", (req : Request, res : Response) => {
  res.render("client/pages/home", {
    pageTitle: "Trang Chủ"
  });
});

app.listen(port, () => {
  console.log(`Đang chạy ở cổng ${port}`)
})