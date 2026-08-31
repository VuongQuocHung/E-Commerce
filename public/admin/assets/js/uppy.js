import { Uppy, Dashboard, XHRUpload } from "https://releases.transloadit.com/uppy/v5.2.1/uppy.min.mjs";
const uppy = new Uppy();

uppy.use(Dashboard, {
  target: '#uppy-upload', 
  inline: true,
  width: "100%",
});


uppy.use(XHRUpload, {
  endpoint: `/${pathAdmin}/file-manager/upload`,
  fieldName: 'files',
  bundle: true,
})

// --- Thêm đoạn này để nhận phản hồi từ backend ---
uppy.on('upload-success', (file, response) => {
  // response.body chính là object JSON { code: "success", message: "Thành công!" } từ backend
  const result = response.body;
  if (result.code === "success") {
    notyf.success(result.message);
  }
  if (result.code === "error") {
    notyf.error(result.message);
  }
});

// Bạn cũng có thể bắt lỗi nếu server trả về mã lỗi (4xx, 5xx)
uppy.on('upload-error', (file, error, response) => {
  console.error("Lỗi khi upload:", error);
  notyf.error("Có lỗi xảy ra trong quá trình upload!");
});