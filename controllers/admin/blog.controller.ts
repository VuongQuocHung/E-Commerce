import { Request, Response } from "express";
import CategoryBlog from "../../models/category-blog.model";
import buildCategoryTree from "../../helpers/category.helper";

export const category = (req : Request, res : Response) => {
  res.render("admin/pages/blog-category", {
    pageTitle: "Danh mục bài viết"
  });
};


export const createCategory = async (req : Request, res : Response) => {
  const categoryList = await CategoryBlog.find({});
  const categoryTree = buildCategoryTree(categoryList, "");
  console.log(categoryTree)
  res.render("admin/pages/blog-category-create", {
    pageTitle: "Tạo danh mục bài viết",
    categoryList: categoryTree,
  });
};

export const createCategoryPost = async (req : Request, res : Response) => {
  const newRecord = new CategoryBlog(req.body);
  await newRecord.save();

  res.json({
    code: "success",
    message: "Tạo danh mục thành công"
  })
}
