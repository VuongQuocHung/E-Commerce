import { Request, Response } from "express";
import CategoryBlog from "../../models/category-blog.model";
import buildCategoryTree from "../../helpers/category.helper";
import { pathAdmin } from "../../configs/variable.config";
import slugify from "slugify";

export const category = async (req : Request, res : Response) => {
  const find:  {
    deleted: boolean,
    search?: RegExp 
  } = {
    deleted: false
  };

  // Tìm kiếm
  if(req.query.keyword) {
    const keyword = slugify(`${req.query.keyword}`, {
      replacement: ' ',
      lower: true, // Chữ thường
    })
    const keywordRegex = new RegExp(keyword, "i"); // Khởi tạo bộ tìm kiếm
    find.search = keywordRegex;
  }
  // Hết tìm kiếm 

  // Phân trang 
  const limit = 3;
  let page = 1;
  if(req.query.page && parseInt(`${req.query.page}`) > 0) {
    page = parseInt(`${req.query.page}`);
  }

  const skip = (page - 1) * limit;
  const totalRecord = await CategoryBlog.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limit);
  const pagination = {
    totalRecord: totalRecord,
    totalPage: totalPage,
    skip: skip
  }
  // Hết phân trang

  const recordList: any = await CategoryBlog
    .find(find)
    .limit(limit)
    .skip(skip)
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
    recordList: recordList,
    pagination: pagination
  });
};


export const createCategory = async (req : Request, res : Response) => {
  const categoryList = await CategoryBlog.find({
    deleted: false
  });
  const categoryTree = buildCategoryTree(categoryList, "");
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

export const editCategory = async (req : Request, res : Response) => {
  try {
    const id = await CategoryBlog.findById(req.params.id);
    const category = await CategoryBlog.findById(id);
    if(!category){
      res.redirect("/admin/blog/category");
      return;
    }

    const categoryList = await CategoryBlog.find({
      deleted: false
    });
    const categoryTree = buildCategoryTree(categoryList, "");

    res.render("admin/pages/blog-category-edit", {
      pageTitle: "Chỉnh sửa danh mục bài viết",
      category: category,
      categoryList: categoryTree,
    });
  } catch (error) {
    console.log(error);
    res.redirect(`/${pathAdmin}/blog/category`);
  }
};

export const editCategoryPatch = async (req : Request, res : Response) => {
  try {
    const id = req.params.id;
    
    const category = await CategoryBlog.findById(id);

    if(!category){
      res.json({
        code: "error",
        message: "Danh mục bài viết không tồn tại!"
      });
      return;
    }

    const existSlug = await CategoryBlog.findOne({
      _id: { $ne: id }, // not equal
      slug: req.body.slug
    });

    if(existSlug) {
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


    await CategoryBlog.findByIdAndUpdate(id, req.body);
    res.json({
      code: "success",
      message: "Cập nhật danh mục thành công"
    })

  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    })
  }
}

export const deleteCategoryPatch = async (req : Request, res : Response) => {
  try {
    const id = await CategoryBlog.findById(req.params.id);
    const category = await CategoryBlog.findById(id);

    if(!category){
      res.json({
        code: "error",
        message: "Danh mục bài viết không tồn tại!"
      });
      return;
    }

    await CategoryBlog.findByIdAndUpdate(id, {
      deleted: true,
      deletedAt: Date.now()
    });

    res.json({
      code: "success",
      message: "Xóa danh mục bài viết thành cong!"
    })
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    });
  }
};
