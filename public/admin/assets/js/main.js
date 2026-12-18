// Khởi tạo Notyf
var notyf = new Notyf({
  duration: 3000,
  position: {
    x: 'right',
    y: 'top'
  },
  dismissible: true
});

const notifyData = sessionStorage.getItem('notify');
if (notifyData) {
  const notify = JSON.parse(notifyData);
  if (notify.type == "success") {
    notyf.success(notify.message);
  }
  if (notify.type == "error") {
    notyf.error(notify.message);
  }
  sessionStorage.removeItem('notify');
}

// Hết Notyf 

// Init TinyMCE
const initTinyMCE = (selector) => {
  tinymce.init({
    selector: selector || '[textarea-mce]',
    plugins: ["anchor", "link", "charmap", "code", "codesample", "emoticons", "image", "insertdatetime", "lists", "advlist", "fullscreen", "media", "preview", "quickbars", "searchreplace", "table", "wordcount"],
    toolbar: 'undo redo | styles | bold italic underline strikethrough | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media fullscreen preview searchreplace | table tabledelete | tableprops tablerowprops tablecellprops | tableinsertrowbefore tableinsertrowafter tabledeleterow | tableinsertcolbefore tableinsertcolafter tabledeletecol',
    quickbars_selection_toolbar: 'bold italic underline | blocks | bullist numlist | blockquote quicklink',
  });
}
initTinyMCE();
// End Init TinyMCE


const drawNotify = (type, message) => {
  sessionStorage.setItem("notify", JSON.stringify({
    type: type,
    message: message
  }))
}
// Hết khởi tạo Notyf

// BlogCategoryCreateForm
const blogCategoryCreateForm = document.querySelector("#blogCategoryCreateForm");
if (blogCategoryCreateForm) {
  const validator = new JustValidate('#blogCategoryCreateForm');

  validator
    .addField('#name', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập tên danh mục!',
      },
    ])
    .addField('#slug', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập đường dẫn!',
      },
    ])
    .onSuccess((event) => {
      const name = event.target.Name.value; // dùng Name để tránh trung với thuộc tính name sẵn có của form
      const parent = event.target.parent.value;
      const description = tinymce.get("description").getContent();
      const slug = event.target.slug.value;
      const status = event.target.status.value;

      const formData = new FormData();
      formData.append("name", name);
      formData.append("parent", parent);
      formData.append("description", description);
      formData.append("slug", slug);
      formData.append("status", status);

      fetch(`/admin/blog/category/create`, {
        method: "POST",
        body: formData
      })
        .then(res => res.json())
        .then(data => {
          if (data.code == 'success') {
            drawNotify(data.code, data.message);
            window.location.reload(); // reload lại trang
          } else {
            notyf.error(data.message);
          }
        })
    })
}
// Hết BlogCategoryCreateForm

// Button Generate Slug 
const btnGenerateSlug = document.querySelector("[btn-generate-slug]");
if (btnGenerateSlug) {
  btnGenerateSlug.addEventListener("click", () => {
    const modelName = btnGenerateSlug.getAttribute("btn-generate-slug");
    const from = btnGenerateSlug.getAttribute("from");
    const to = btnGenerateSlug.getAttribute("to");
    const string = document.querySelector(`[name="Name"]`).value;

    const dataFinal = {
      string: string,
      modelName: modelName
    };

    fetch(`/${pathAdmin}/helper/generate-slug`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(dataFinal)
    })
      .then(res => res.json())
      .then(data => {
        if (data.code == "error") {
          notyf.error(data.message);
        }

        if (data.code == "success") {
          document.querySelector(`[name="${to}"]`).value = data.slug;
        }
      });
  })
}
// Hết Button Generate Slug 

// Blog Category Edit Form
const blogCategoryEditForm = document.querySelector('#blogCategoryEditForm');
if (blogCategoryEditForm) {
  const validator = new JustValidate('#blogCategoryEditForm');

  validator
    .addField('#name', [
      {
        rule: 'required',
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .addField('#slug', [
      {
        rule: 'required',
        errorMessage: "Vui lòng nhập đường dẫn!",
      },
    ])
    .onSuccess((event) => {
      const id = event.target.id.value;
      const name = event.target.name.value;
      const slug = event.target.slug.value;
      const parent = event.target.parent.value;
      const status = event.target.status.value;
      const description = tinymce.get("description").getContent();

      // Tạo FormData
      const formData = new FormData();
      formData.append("name", name);
      formData.append("slug", slug);
      formData.append("parent", parent);
      formData.append("status", status);
      formData.append("description", description);

      fetch(`/${pathAdmin}/blog/category/edit/${id}`, {
        method: "PATCH",
        body: formData
      })
        .then(res => res.json())
        .then(data => {
          if (data.code == "error") {
            notyf.error(data.message);
          }
          if (data.code == "success") {
            notyf.success(data.message);
          }
        })
    });
}
// End Blog Category Edit Form

// Button Api 
const listButtonApi = document.querySelectorAll("[button-api]");
if (listButtonApi.length > 0) {
  listButtonApi.forEach(item => {
    item.addEventListener("click", () => {
      const api = item.getAttribute("data-api");
      const method = item.getAttribute("data-method");
      fetch(api, {
        method: method || "GET"
      })
        .then(res => res.json())
        .then(data => {
          if (data.code == "error") {
            notyf.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.reload();
          }
        })
    })
  })
}
// End Button Api 

// Form Search 
const formSearch = document.querySelector("[formSearch]");
if (formSearch) {
  const url = new URL(location.href);
  formSearch.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = e.target.keyword.value;
    if (value) {
      url.searchParams.set("keyword", value);
    } else {
      url.searchParams.delete("keyword");
    }
    location.href = url.href;
  })

  const valueCurrent = url.searchParams.get("keyword");
  if (valueCurrent) {
    formSearch.keyword.value = valueCurrent.trim().replace(/\s+/g, " ");
  }
}
// End Form Search

// Pagination 
const pagination = document.querySelector("[pagination]");
if (pagination) {
  const url = new URL(location.href);
  pagination.addEventListener("change", (e) => {
    const value = event.target.value;
    if (value) {
      url.searchParams.set("page", value);
    } else {
      url.searchParams.delete("page");
    }
    location.href = url.href;
  })

  const valueCurrent = url.searchParams.get("page");
  if (valueCurrent) {
    pagination.value = valueCurrent;
  }
}
// End Pagination

// Button Copy
const listButtonCopy = document.querySelectorAll("[button-copy]");
if (listButtonCopy.length > 0) {
  listButtonCopy.forEach(item => {
    item.addEventListener("click", () => {
      const value = item.getAttribute("data-value");
      navigator.clipboard.writeText(value);
      notyf.success("Đã copy!");
    })
  })
}
// End Button Copy

// Button Preview 
const listButtonPreviewFile = document.querySelectorAll("[button-preview-file]");
if (listButtonPreviewFile.length > 0) {
  const innerPreview = document.querySelector("#modalPreviewFile .inner-preview");
  listButtonPreviewFile.forEach(item => {
    item.addEventListener("click", () => {
      const file = item.getAttribute("data-file");
      const mimetype = item.getAttribute("data-mimetype");
      console.log(mimetype);

      // Ảnh
      if (mimetype.includes("image")) {
        innerPreview.innerHTML = `
          <img src="${file}" width="100%" />
        `;
      }

      // Video
      else if (mimetype.includes("video")) {
        innerPreview.innerHTML = `
          <video width="100%" controls>
            <source src="${file}">
          </video>
        `;
      }

      // Audio
      else if (mimetype.includes("audio")) {
        innerPreview.innerHTML = `
          <audio width="100%" controls>
            <source src="${file}">
          </audio>
        `;
      }

      // PDF
      else if (mimetype.includes("pdf")) {
        innerPreview.innerHTML = `
          <iframe
            src="${file}"
            width="100%"
            height="600px"
            frameborder="0">
          </iframe>
        `;
      }

      // Word
      else if (
        mimetype.includes("word") ||
        mimetype.includes("doc") ||
        mimetype.includes("msword") ||
        mimetype.includes("officedocument.wordprocessingml")
      ) {
        innerPreview.innerHTML = `
          <iframe
            src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(file)}"
            width="100%"
            height="600px"
            frameborder="0">
          </iframe>
        `;
      }

      // Excel
      else if (
        mimetype.includes("excel") ||
        mimetype.includes("spreadsheetml") ||
        mimetype.includes("sheet") ||
        mimetype.includes("csv")
      ) {
        innerPreview.innerHTML = `
          <iframe
            src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(file)}"
            width="100%"
            height="600px"
            frameborder="0">
          </iframe>
        `;
      }

      // PowerPoint
      else if (
        mimetype.includes("powerpoint") ||
        mimetype.includes("presentationml")
      ) {
        innerPreview.innerHTML = `
          <iframe
            src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(file)}"
            width="100%"
            height="600px"
            frameborder="0">
          </iframe>
        `;
      }

      // Các file khác
      else {
        innerPreview.innerHTML = `
          <div class="text-center p-4">
            <p>Không hỗ trợ xem trước loại file này.</p>
            <a href="${file}" download class="btn btn-primary">
              Tải xuống
            </a>
          </div>
        `;
      }


    })
  })
}
// End Button Preview

// Button Change File Name
const listButtonChangeFileName = document.querySelectorAll("[button-change-file-name]");
if (listButtonChangeFileName.length > 0) {
  const form = document.querySelector("#modalChangeFileName form");

  // Bắt sự kiện click vào nút
  listButtonChangeFileName.forEach(item => {
    item.addEventListener("click", () => {
      const fileId = item.getAttribute("data-file-id");
      const fileName = item.getAttribute("data-file-name");
      form.fileId.value = fileId;
      form.fileName.value = fileName;
    })
  })

  // Bắt sự kiện submit form
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fileId = form.fileId.value;
    const newFileName = form.fileName.value;

    const dataFinal = {
      fileId: fileId,
      newFileName: newFileName
    };

    fetch(`/${pathAdmin}/file-manager/change-file-name`, {
      method: "PATCH",
      body: JSON.stringify(dataFinal),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(res => res.json())
      .then(data => {
        if (data.code == "error") {
          notyf.error(data.message);
        }

        if (data.code == "success") {
          drawNotify(data.code, data.message);
          location.reload();
        }
      })
  })
}
// End Button Change File Name

// Button Delete File
const listButtonDeleteFile = document.querySelectorAll("[button-delete-file]");
if (listButtonDeleteFile.length > 0) {

  // Bắt sự kiện click vào nút
  listButtonDeleteFile.forEach(item => {
    item.addEventListener("click", () => {
      const fileId = item.getAttribute("data-file-id");
      const fileName = item.getAttribute("data-file-name");

      const isConfirm = confirm(`Xác nhận xóa file ${fileName} ?`);
      if (!isConfirm) {
        return;
      }

      fetch(`/${pathAdmin}/file-manager/delete-file/${fileId}`, {
        method: "DELETE"
      })
        .then(res => res.json())
        .then(data => {
          if (data.code == "error") {
            notyf.error(data.message);
          }

          if (data.code == "success") {
            drawNotify(data.code, data.message);
            location.reload();
          }
        })
    })
  })
}
// End Button Delete File 

// Form Create Folder 
const formCreateFolder = document.querySelector("[form-create-folder]");
if (formCreateFolder) {
  formCreateFolder.addEventListener("submit", (event) => {
    event.preventDefault();
    const folderName = formCreateFolder.folderName.value;
    if (!folderName) {
      notyf.error("Vui lòng nhập tên thư mục!");
      return;
    }

    const dataFolder = {
      folderName: folderName
    };

    fetch(`/${pathAdmin}/file-manager/folder/create`, {
      method: "POST",
      body: JSON.stringify(dataFolder),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(res => res.json())
      .then(data => {
        if (data.code == "error") {
          notyf.error(data.message);
        }

        if (data.code == "success") {
          drawNotify(data.code, data.message);
          location.reload();
        }
      })
  })
}
// End Form Create Folder