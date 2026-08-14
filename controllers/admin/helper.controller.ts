import { Request, Response } from "express";
import slugify from 'slugify';
import { generateRandomString } from "../../helpers/generate.helper";

import mongoose from "mongoose";

export const generateSlugPost = async (req : Request, res : Response) => {
  const { string, modelName } = req.body;

  let slug = slugify(string, {
    lower: true, // chữ thường
    strict: true, // Loại bỏ ký tự đặc biệt
  });

  const Model = mongoose.model(modelName);
  
  const existSlug = await Model.findOne({
    slug: slug
  })

  if(existSlug){
    slug = `${slug}-${generateRandomString(4)}`;
  }
  res.json({
    code: "success",
    message: "Tạo đường dẫn tự động thành công!",
    slug: slug
  })
  // kiểm tra số nguyên tố
  
};