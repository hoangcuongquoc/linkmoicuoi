/* ==========================================================
   THÔNG TIN THIỆP CƯỚI — chỉ cần sửa file này
   Ảnh đặt trong thư mục /images với đúng tên file bên dưới.
   ========================================================== */
window.WEDDING = {
  // Số phiên bản: đổi mỗi lần cập nhật để điện thoại không dùng ảnh/nhạc cũ đã lưu
  version: "202611291806",

  // --- Cô dâu & chú rể ---
  groom: { short: "Quốc Cường", full: "Hoàng Quốc Cường", title: "Út Nam" },
  bride: { short: "Mỹ Huệ", full: "Lê Thị Mỹ Huệ", title: "Ái Nữ" },
  monogram: "C&H", // chữ lồng trên phong bì và đĩa than

  // --- Ngày chính (tiệc cưới) — hiện ở trang bìa và dùng cho đếm ngược ---
  date: "2026-12-25T17:30:00+07:00",
  weekday: "Thứ Sáu",
  dateText: "25 . 12 . 2026",
  dateShort: "25.12.2026",
  day: "25",
  month: "12",
  year: "2026",
  lunar: "Nhằm ngày 17 tháng 11 năm Bính Ngọ",

  // --- Hai bên gia đình ---
  groomFamily: {
    father: "Ông Hoàng Xuân Tiến",
    mother: "Bà Hoàng Bích Sơn",
    address: "P. Cam Ly - Đà Lạt",
  },
  brideFamily: {
    father: "Ông Lê Văn Hùng",
    mother: "Bà Hà Thị Liên",
    address: "Xã Hoà Xuân, Đắk Lắk",
  },

  // --- Lễ thành hôn (hôn lễ) ---
  ceremony: {
    place: "Tư Gia",
    address: "P. Cam Ly - Đà Lạt",
    time: "09:30",
    weekday: "Thứ Năm",
    day: "24",
    month: "12",
    year: "2026",
    lunar: "Nhằm ngày 16 tháng 11 năm Bính Ngọ",
    mapQuery: "", // điền địa chỉ chính xác của tư gia để hiện bản đồ
  },

  // --- Tiệc cưới (có thể thêm/bớt) ---
  parties: [
    {
      title: "Tiệc cưới",
      time: "17:30",
      dateLine: "Thứ Sáu · 25 . 12 . 2026",
      welcome: "17:30",
      start: "18:00",
      place: "Merperle Dalat Hotel",
      hall: "Sảnh Romance",
      address: "01 Hùng Vương, P. Xuân Hương - Đà Lạt",
      mapQuery: "Merperle Dalat Hotel, 01 Hùng Vương, Đà Lạt",
    },
  ],

  // --- Lịch trình ---
  schedule: [
    { time: "09:30", date: "Thứ Năm · 24.12.2026", title: "Lễ thành hôn", note: "Tư gia", icon: "arch" },
    { time: "17:30", date: "Thứ Sáu · 25.12.2026", title: "Đón khách", note: "Merperle Dalat Hotel", icon: "cheers" },
    { time: "18:00", date: "Thứ Sáu · 25.12.2026", title: "Khai tiệc", note: "Sảnh Romance", icon: "cake" },
  ],

  // --- Lời cảm ơn (lấy từ thiệp in) ---
  // --- Dress code (màu trang phục gợi ý cho khách) ---
  dressCode: {
    note: "Cùng nhau khoác lên sắc hồng, kem, be và nâu nhạt, tạo nên một ngày thật đẹp!",
    colors: [
      { name: "Trắng", hex: "#FFFFFF" },
      { name: "Hồng pastel", hex: "#F7DDE2" },
      { name: "Hồng phấn", hex: "#EFBFC4" },
      { name: "Hồng nude", hex: "#E8CFC8" },
      { name: "Kem", hex: "#F5E7D9" },
      { name: "Be", hex: "#E8D6C3" },
      { name: "Nâu nhạt", hex: "#BFA692" },
    ],
  },

  thanksNote: "Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi",

  // --- Ảnh ---
  images: {
    cover: "images/cover.jpg",
    coverBg: "images/album-3.jpg",   // ảnh nền màn hình phong bì
    stdBg: "images/cover.jpg",       // ảnh nền phần đếm ngược
    strip1: "images/chu-re.jpg",     // 3 ảnh trong dải photobooth
    strip2: "images/co-dau.jpg",
    strip3: "images/album-2.jpg",
    groom: "images/chu-re.jpg",
    bride: "images/co-dau.jpg",
    album: [], // thiệp riêng: không có mục album
  },

  // --- Google Form nhận xác nhận tham dự & lời chúc ---
  // Form riêng của thiệp riêng: https://docs.google.com/forms/d/1JBRJ7eRsGqPbQbE-ygG2JhcAxrPNtvoUb7X4BcN996U/edit#responses
  // Bảng tính câu trả lời: https://docs.google.com/spreadsheets/d/1X0H1cEWivpbI9ib5eEt5QqUgnGunOoNYhyIw7R8FVno/edit
  googleForm: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLScgpii80nKC5a1RPGLXL_J-hr_Ee3QsQmxHtj2Wwg64i8XAFw/formResponse",
    fields: {
      name: "entry.1539461885",   // Tên của bạn
      attend: "entry.1963804841", // Bạn sẽ tham dự?
      guests: "entry.1525052452", // Số người tham dự
      type: "entry.1457231691",   // Loại phản hồi
      msg: "entry.537340074",     // Lời nhắn / Lời chúc
    },
  },

  // --- Nhạc nền: file mp3 đặt trong thư mục /audio ---
  // Trộn ngẫu nhiên thứ tự phát mỗi lần mở thiệp, hết bài tự chuyển bài kế
  music: [
    "audio/music.mp3",   // 'một đời' - 14 Casper & Bon Nghiêm
    "audio/music-2.mp3", // 'Một Nhà' - Da LAB
    "audio/music-5.mp3", // 'Vạn Vật Như Muốn Ta Bên Nhau' - RIO
    "audio/music-6.mp3", // 'Gói Con Tim Làm Quà' - Bò Sữa Bay OST
    "audio/music-7.mp3", // 'Già Cùng Nhau Là Được' - Tùng TeA ft. PC
  ],
};
