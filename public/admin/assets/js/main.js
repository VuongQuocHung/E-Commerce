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
      const description = event.target.description.value;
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

