import { Uppy, Dashboard, XHRUpload } from "https://releases.transloadit.com/uppy/v5.2.1/uppy.min.mjs";
const upplyUpload = document.querySelector("#uppy-upload");
if(upplyUpload){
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
  uppy.on('complete', (result) => {
      // result.successful là một mảng chứa thông tin các file thành công
      if (result.successful.length > 0) {
        // Lấy phản hồi từ server của file đầu tiên trong danh sách thành công
        // Vì dùng bundle: true nên response của các file trong cùng đợt là như nhau
        const response = result.successful[0].response;
        const body = response.body;

        if (body.code === "success") {
          drawNotify(body.code, body.message);
          location.reload();
        } else if (body.code === "error") {
          notyf.error(body.message);
        }
      }

      if (result.failed.length > 0) {
        notyf.error("Có lỗi xảy ra với một số tệp tin.");
      }
  });
  // Bạn cũng có thể bắt lỗi nếu server trả về mã lỗi (4xx, 5xx)
  uppy.on('upload-error', (file, error, response) => {
    console.error("Lỗi khi upload:", error);
    notyf.error("Có lỗi xảy ra trong quá trình upload!");
  });
}