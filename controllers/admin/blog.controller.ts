import { Request, Response } from "express";
import CategoryBlog from "../../models/category-blog.model";
import buildCategoryTree from "../../helpers/category.helper";
import slugify from "slugify";

export const category = async (req : Request, res : Response) => {
  const recordList: any = await CategoryBlog
    .find({
      deleted: false
    })
    .sort({
      createAt: "desc"
    });

    for(const item of recordList){
      if(item.parent){
        const parent = await CategoryBlog.findById(item.parent);
        item.parentName = parent ? parent.name : "";
      }
    }
  
  res.render("admin/pages/blog-category", {
    pageTitle: "Danh mục bài viết",
    recordList: recordList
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
  try {
    const existSlug = await CategoryBlog.findOne({
      slug: req.body.slug
    });

    if(existSlug){
      res.json({
        code: "error",
        message: "Đường dẫn đã tồn tại!"
      });
      return;
    }

    req.body.search = slugify(`${req.body.name} ${req.body.slug}`, {
      replacement:' ',
      lower: true
    });

    const newRecord = new CategoryBlog(req.body);
    await newRecord.save();

    res.json({
      code: "success",
      message: "Tạo danh mục thành công"
    })

  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    })
  }
}
