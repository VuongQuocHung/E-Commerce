import { Request, Response } from 'express';
import FormData from 'form-data';
import axios from 'axios';
import Media from '../../models/media.model';
import moment from 'moment';
import { formatFileSize } from '../../helpers/format.helper';
import { domainCDN } from '../../configs/variable.config';

export const fileManager = async (req: Request, res: Response) => {
  const find = {};

  // Phân trang 
  const limit = 6;
  let page = 1;
  if (req.query.page && parseInt(`${req.query.page}`) > 0) {
    page = parseInt(`${req.query.page}`);
  }

  const skip = (page - 1) * limit;
  const totalRecord = await Media.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limit);
  const pagination = {
    totalRecord: totalRecord,
    totalPage: totalPage,
    skip: skip
  }
  // Hết phân trang

  // Danh sách file
  const listFile: any = await Media
    .find(find)
    .limit(limit)
    .skip(skip)
    .sort({
      createdAt: "desc"
    })

  for (const item of listFile) {
    item.createdAtFormat = moment(item.createdAt).format("HH:mm - DD/MM/YYYY");
    item.sizeFormat = formatFileSize(item.size);
  }

  // Hết danh sách filedata

  // Danh sách folder 
  let listFolder = [];
  const response = await axios.get(`${domainCDN}/file-manager/folder/list`);
  if (response.data.code === "success") {
    listFolder = response.data.listFolder;
    for (const item of listFolder) {
      item.createdAtFormat = moment(item.createdAt).format("HH:mm - DD/MM/YYYY");
    }
  }
  // Hết danh sách folder

  res.render("admin/pages/file-manager", {
    pageTitle: "Quản lý file",
    listFile: listFile,
    listFolder: listFolder,
    pagination: pagination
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

    const response = await axios.post(`${domainCDN}/file-manager/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
      }
    });

    if (response.data.code === "error") {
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

export const changeFileNamePatch = async (req: Request, res: Response) => {
  try {
    const { fileId, newFileName } = req.body;

    if (!fileId || !newFileName) {
      res.json({
        code: "error",
        message: "Thiếu thông tin cần thiết!"
      });
      return;
    }

    const record = await Media.findOne({
      _id: fileId
    });

    if (!record) {
      res.json({
        code: "error",
        message: "Không tìm thấy file!"
      });
      return;
    }

    const formData = new FormData();
    formData.append('oldFileName', record.filename);
    formData.append('newFileName', newFileName);
    formData.append('folder', record.folder);

    const response = await axios.patch(`${domainCDN}/file-manager/change-file-name`, formData, {
      headers: {
        ...formData.getHeaders(),
      } // cần thiết để gửi đúng multipart/form-data
    });

    if (response.data.code == "error") {
      res.json({
        code: "error",
        message: response.data.message
      })
      return;
    }

    await Media.updateOne({
      _id: fileId
    }, {
      filename: newFileName
    });

    res.json({
      code: "success",
      message: "Đã đổi tên file!"
    });
  } catch (error) {
    console.error(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    });
  }
}

export const deleteFileDel = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const record = await Media.findOne({
      _id: id
    });

    if (!record) {
      res.json({
        code: "error",
        message: "Không tìm thấy file!"
      });
      return;
    }

    const formData = new FormData();
    formData.append('fileName', record.filename);
    formData.append('folder', record.folder);

    const response = await axios.patch(`${domainCDN}/file-manager/delete-file`, formData, {
      headers: {
        ...formData.getHeaders(),
      } // cần thiết để gửi đúng multipart/form-data
    });

    if (response.data.code == "error") {
      res.json({
        code: "error",
        message: response.data.message
      })
      return;
    }

    await Media.deleteOne({
      _id: id
    });


    res.json({
      code: "success",
      message: "Đã xóa file!"
    });
  } catch (error) {
    console.error(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    });
  }
}

export const createFolderPost = async (req: Request, res: Response) => {
  try {
    const { folderName } = req.body;

    if (!folderName) {
      res.json({
        code: "error",
        message: 'Vui lòng gửi kèm tên thư mục!'
      });
      return;
    }

    const formData = new FormData();
    formData.append('folderName', folderName);

    const response = await axios.post(`${domainCDN}/file-manager/create/folder`, formData, {
      headers: {
        ...formData.getHeaders(),
      } // cần thiết để gửi đúng multipart/form-data
    });

    if (response.data.code === "error") {
      res.json({
        code: "error",
        message: response.data.message
      });
      return;
    }

    res.json({
      code: "success",
      message: response.data.message
    });
  } catch (error) {
    console.error(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    });
  }
}