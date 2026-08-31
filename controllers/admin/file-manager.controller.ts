import { Request, Response } from 'express';

export const fileManager = (req: Request, res: Response) => {
  res.render("admin/pages/file-manage", {
    pageTitle: "Quản lý file"
  });
}


export const uploadPost = (req: Request, res: Response) => {
  console.log(req.files);

  res.json({
    code: "success",
    message: "Upload thành công!"
  })
}