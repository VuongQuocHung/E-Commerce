// Khởi tạo Notyf // Create an instance of Notyf
var notyf = new Notyf({
  duration: 3000,
  position: {
    x: 'right',
    y: 'top'
  },
  dismissible: true
});

const notifyData = sessionStorage.getItem('notify');
if(notifyData){
  const notify = JSON.parse(notifyData);
  if(notify.type == "success"){
    notyf.success(notify.message);
  }
  if(notify.type == "error"){
    notyf.error(notify.message);
  }
  sessionStorage.removeItem('notify');
}

const drawNotify = (type, message) => {
  sessionStorage.setItem("notyf", JSON.stringify({
    type: type,
    message: message
  }))
}
// Hết khởi tạo Notyf

const blogCategoryCreateForm = document.querySelector("#blogCategoryCreateForm");
if(blogCategoryCreateForm){
  const validator = new JustValidate('#blogCategoryCreateForm');
  
  validator
    .addField('#name', [
      {
        rule: 'required',
        errorMessage: 'Vui lòng nhập tên danh mục'
      },
    ]) 
    .onSuccess((event) => {
      const name = event.target.Name.value; // dùng Name để tránh trung với thuộc tính name sẵn có của form
      const parent = event.target.parent.value;
      const description = event.target.description.value;
      const formData = new FormData();
      formData.append("name", name);
      formData.append("parent", parent);
      formData.append("description", description);

      fetch(`/admin/blog/category/create`, {
        method: "POST",
        body: formData
      })
        .then(res => res.json())
        .then(data => {
          if(data.code == 'success'){
            notyf.success(data.message);
            window.location.reload(); // reload lại trang
          } else {
            drawNotify(data.code, data.message);
            window.location.reload(); // reload lại trang
          }
        })
    }) 
}