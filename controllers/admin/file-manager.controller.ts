import { Request, Response } from 'express';
import FormData from 'form-data';
import axios from 'axios';
import Media from '../../models/media.model';
import moment from 'moment';
import { formatFileSize } from '../../helpers/format.helper';

export const fileManager = async (req: Request, res: Response) => {
  const listFile: any = await Media
    .find({})
    .sort({
      createdAt: "desc"
    });

  for(const item of listFile) {
    item.createdAtFormat = moment(item.createdAt).format("HH:mm - DD/MM/YYYY");
    item.sizeFormat = formatFileSize(item.size);
  }

  res.render("admin/pages/file-manager", {
    pageTitle: "Quản lý file",
    listFile: listFile
  });
}


export const uploadPost = async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];

    const formData = new FormData();

    files.forEach(file => {
      formData.append('files', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype
      });
    });

    const response = await axios.post('http://localhost:4000/file-manager/upload', formData, {
      headers: {
        ...formData.getHeaders(),
      }
    });

    if(response.data.code === "error") {
      return res.json({
        code: "error",
        message: response.data.message
      })
    }

    await Media.insertMany(response.data.savedLinks);

    res.json({
      code: "success",
      message: response.data.message
    })
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    });
  }
}