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
if(blogCategoryEditForm) {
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
          if(data.code == "error") {
            notyf.error(data.message);
          }
          if(data.code == "success") {
            notyf.success(data.message);
          }
        })
    });
}
// End Blog Category Edit Form

// Button Api 
const listButtonApi = document.querySelectorAll("[button-api]");
if(listButtonApi.length > 0){
  listButtonApi.forEach(item => {
    item.addEventListener("click", () => {
      const api = item.getAttribute("data-api");
      const method = item.getAttribute("data-method");
      fetch(api, {
        method: method || "GET"
      })
        .then(res => res.json())
        .then(data => {
          if(data.code == "error") {
            notyf.error(data.message);
          }
          if(data.code == "success") {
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
if(formSearch) {
  const url = new URL(location.href);
  formSearch.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = e.target.keyword.value;
    if(value){
      url.searchParams.set("keyword", value);
    } else {
      url.searchParams.delete("keyword");
    }
    location.href = url.href;
  })

  const valueCurrent = url.searchParams.get("keyword");
  if(valueCurrent) {
    formSearch.keyword.value = valueCurrent.trim().replace(/\s+/g, " ");
  }
}
// End Form Search

// Pagination 
const pagination = document.querySelector("[pagination]");
if(pagination) {
  const url = new URL(location.href);
  pagination.addEventListener("change", (e) => {
    const value = event.target.value;
    if(value){
      url.searchParams.set("page", value);
    } else {
      url.searchParams.delete("page");
    }
    location.href = url.href;
  })

  const valueCurrent = url.searchParams.get("page");
  if(valueCurrent) {
    pagination.value = valueCurrent;
  }
}
// End Pagination

// Button Copy
const listButtonCopy = document.querySelectorAll("[button-copy]");
console.log(listButtonCopy);
if(listButtonCopy.length > 0){
  listButtonCopy.forEach(item => {
    item.addEventListener("click", ()=>{
      const value = item.getAttribute("data-value");
      navigator.clipboard.writeText(value);
      notyf.success("Đã copy!");
    })
  })
}
// End Button Copy

