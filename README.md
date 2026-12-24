# AR Drawing

Biến một bức ảnh thành nét vẽ rồi đồ lại lên giấy thật, ngay trong trình duyệt.

## Ba cách vẽ

- **Vẽ cùng camera:** hình mờ nằm cố định trên khung camera, vẽ theo khi nhìn qua màn hình.
- **Đặt giấy lên điện thoại:** màn hình sáng trắng như hộp đèn, có khóa chạm.
- **Vẽ với AR:** app dò tờ giấy trắng trong khung hình và giữ hình bám theo tờ giấy.

Khi không có camera, app dùng một cảnh bàn vẽ mô phỏng.

## Chạy

Trang tĩnh, không cần cài đặt hay build:

```sh
python3 -m http.server 8000
```

Mở <http://localhost:8000>. Trình duyệt chỉ cho dùng camera trên `localhost` hoặc `https`, nên muốn thử trên điện thoại thì cần đưa lên nơi có HTTPS, ví dụ GitHub Pages.

## Mã nguồn

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Các màn hình và biểu tượng |
| `style.css` | Giao diện, có chế độ sáng và tối |
| `app.js` | Tách nét (Canny), dò và bám tờ giấy, phép chiếu phối cảnh, cảnh mô phỏng |

Ảnh được xử lý trên thiết bị, không gửi đi đâu. Phông chữ tải từ Google Fonts.

## Giới hạn

AR cần giấy trắng trên mặt bàn sẫm màu và đủ sáng. Nếu app không nhận ra giấy, vào **Vị trí → Góc giấy** để tự đặt bốn góc.
