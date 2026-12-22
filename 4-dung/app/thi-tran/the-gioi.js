// Thị Trấn Hello – bản đồ đi dạo. Toạ độ thế giới: x sang phải, y xuống dưới; mỗi vật đứng ở (x, y) = điểm giữa chân.
// w = bề rộng hiện (px thế giới), h = chiều cao (người). chan = [rộng, sâu] vùng không đi qua được (mặc định theo loại).
// tu = từ tiếng Anh (id trong tu-vung.js hoặc tuMoi trong loi.js). Thêm vật: thêm 1 dòng, không cần sửa code.
window.TT = {
  W: 2600, H: 2000,
  // ---- mặt đất ----
  duong: [                       // đường xe chạy: hình chữ nhật
    { x: 0, y: 792, w: 2600, h: 128 },
    { x: 1240, y: 920, w: 110, h: 476 }
  ],
  leDuong: [                     // vỉa hè
    { x: 0, y: 754, w: 2600, h: 38 }, { x: 0, y: 920, w: 2600, h: 38 },
    { x: 1204, y: 958, w: 36, h: 438 }, { x: 1350, y: 958, w: 36, h: 438 }
  ],
  loiDi: [                       // lối đi lát gạch
    { x: 70, y: 1396, w: 2460, h: 58 },
    { x: 1256, y: 1454, w: 78, h: 90 },
    { x: 1262, y: 1735, w: 66, h: 70 }
  ],
  vachKe: { x: 702, w: 118 },   // vạch qua đường trước trường
  quangTruong: { x: 1295, y: 1600, r: 165 },
  ao: { x: 2330, y: 530, rx: 175, ry: 88 },
  bien: { cat: 1790, nuoc: 1905 },
  vungDi: { tren: 335 },         // phía trên y này là rừng cây, không đi vào

  // ---- nhà cửa ----
  nha: [
    { id: "nha", h: "nha", x: 330, y: 1396, w: 330, tu: "house", ten: "HOME", cua: [470, 1450] },
    { id: "tiem-banh", h: "tiem-banh", x: 760, y: 1396, w: 300, tu: "bakery", ten: "BAKERY", cua: [880, 1452] },
    { id: "sieu-thi", h: "sieu-thi", x: 1720, y: 1396, w: 480, tu: "supermarket", ten: "SUPERMARKET", cua: [1720, 1452] },
    { id: "quan-an", h: "quan-an", x: 2240, y: 1396, w: 360, tu: "restaurant", ten: "PHO", cua: [2330, 1452] },
    { id: "truong", h: "truong", x: 760, y: 754, w: 560, tu: "school", ten: "SCHOOL", cua: [900, 778] },
    { id: "vui-choi", h: "vui-choi", x: 1810, y: 752, w: 430, tu: "playground", ten: "PLAYGROUND", cua: [1700, 780], chan: [380, 150] },
    { id: "phun-nuoc", h: "dai-phun-nuoc", x: 1295, y: 1640, w: 240, tu: "fountain", chan: [230, 110] },
    { id: "tram-a", h: "tram-bus", x: 2150, y: 758, w: 230, tu: "bus-stop", chan: [200, 30] },
    { id: "tram-b", h: "tram-bus", x: 300, y: 758, w: 230, tu: "bus-stop", chan: [200, 30] }
  ],

  // ---- cây, đồ vật (đứng yên, chạm được) ----
  vat: [
    // rừng cây phía trên
    { h: "cay-tron", x: 60, y: 250, w: 190 }, { h: "cay-cao", x: 170, y: 210, w: 100 }, { h: "cay-hoa", x: 300, y: 260, w: 200 },
    { h: "cay-tron", x: 450, y: 220, w: 180 }, { h: "cay-cao", x: 560, y: 255, w: 100 }, { h: "cay-tron", x: 690, y: 215, w: 200 },
    { h: "cay-cao", x: 820, y: 250, w: 105 }, { h: "cay-hoa", x: 960, y: 225, w: 190 }, { h: "cay-tron", x: 1100, y: 265, w: 190 },
    { h: "cay-cao", x: 1220, y: 215, w: 100 }, { h: "cay-tron", x: 1350, y: 250, w: 200 }, { h: "cay-hoa", x: 1500, y: 215, w: 190 },
    { h: "cay-cao", x: 1620, y: 260, w: 100 }, { h: "cay-tron", x: 1750, y: 225, w: 190 }, { h: "cay-cao", x: 1880, y: 250, w: 105 },
    { h: "cay-tron", x: 2200, y: 230, w: 200 }, { h: "cay-cao", x: 2330, y: 250, w: 100 },
    { h: "cay-hoa", x: 2460, y: 235, w: 190 }, { h: "cay-tron", x: 2580, y: 270, w: 180 },
    // phía bắc đường lớn
    { h: "cay-tron", x: 150, y: 560, w: 180 }, { h: "cay-cao", x: 300, y: 500, w: 100 }, { h: "bui-hoa", x: 410, y: 690, w: 95 },
    { h: "khom-hoa", x: 230, y: 700, w: 85 }, { h: "da", x: 110, y: 690, w: 80 },
    { h: "ghe", x: 1110, y: 768, w: 110, tu: "bench" },
    { h: "cay-hoa", x: 1180, y: 560, w: 190 }, { h: "bui-xanh", x: 1310, y: 690, w: 100 }, { h: "cay-cao", x: 1420, y: 520, w: 100 },
    { h: "bong-bay", x: 1530, y: 772, w: 100, tu: "balloons" },
    { id: "cay-tao", h: "cay-tao", x: 2010, y: 450, w: 190, tu: "apple-tree", chan: [50, 22] },
    { h: "bui-hoa", x: 2500, y: 690, w: 95 }, { h: "khom-hoa", x: 2380, y: 700, w: 85 }, { h: "da", x: 2540, y: 560, w: 80 },
    { h: "cay-tron", x: 2560, y: 440, w: 180 }, { h: "bui-xanh", x: 2150, y: 640, w: 100 },
    { id: "den-gt", h: "den-giao-thong", x: 845, y: 788, w: 48, tu: "traffic-light", chan: [16, 10] },
    // đèn đường
    { h: "den-duong", x: 470, y: 788, w: 50, tu: "street-lamp", chan: [16, 10] }, { h: "den-duong", x: 1180, y: 788, w: 50, tu: "street-lamp", chan: [16, 10] },
    { h: "den-duong", x: 1990, y: 788, w: 50, tu: "street-lamp", chan: [16, 10] },
    { h: "den-duong", x: 150, y: 956, w: 50, tu: "street-lamp", chan: [16, 10] }, { h: "den-duong", x: 1000, y: 956, w: 50, tu: "street-lamp", chan: [16, 10] },
    { h: "den-duong", x: 1600, y: 956, w: 50, tu: "street-lamp", chan: [16, 10] }, { h: "den-duong", x: 2450, y: 956, w: 50, tu: "street-lamp", chan: [16, 10] },
    // giữa đường lớn và dãy nhà phía nam
    { h: "cay-tron", x: 1010, y: 1180, w: 180 }, { h: "bui-hoa", x: 1120, y: 1300, w: 95 }, { h: "cay-cao", x: 560, y: 1080, w: 100 },
    { h: "cay-hoa", x: 2480, y: 1120, w: 180 }, { h: "bui-xanh", x: 1440, y: 1200, w: 100 }, { h: "cay-cao", x: 1990, y: 1080, w: 100 },
    { h: "tru-nuoc", x: 1170, y: 1392, w: 36, tu: "hydrant", chan: [20, 10] },
    { h: "xe-dap", x: 590, y: 1430, w: 95, tu: "bike", chan: [80, 14] },
    { h: "xe-may", x: 2470, y: 1440, w: 100, tu: "motorbike", chan: [86, 14] },
    { h: "thung-rac", x: 1090, y: 1450, w: 46, tu: "bin", chan: [34, 12] },
    // phía nam lối đi
    { h: "cay-hoa", x: 120, y: 1640, w: 190 }, { h: "khom-hoa", x: 300, y: 1560, w: 85 }, { h: "bui-xanh", x: 470, y: 1700, w: 100 },
    { h: "cay-tron", x: 720, y: 1700, w: 180 }, { h: "khom-hoa", x: 900, y: 1560, w: 85 }, { h: "da", x: 980, y: 1740, w: 80 },
    { h: "ghe", x: 1100, y: 1600, w: 110, tu: "bench" }, { h: "ghe", x: 1500, y: 1560, w: 110, tu: "bench" },
    { h: "xe-kem", x: 1580, y: 1700, w: 120, tu: "ice-cream-cart", chan: [100, 18] },
    { h: "chau-cay", x: 1150, y: 1700, w: 58, tu: "plant-pot" }, { h: "chau-cay", x: 1440, y: 1720, w: 58, tu: "plant-pot" },
    { h: "cay-tron", x: 1850, y: 1620, w: 190 }, { h: "khom-hoa", x: 2050, y: 1560, w: 85 }, { h: "cay-cao", x: 2250, y: 1600, w: 100 },
    { h: "cay-hoa", x: 2470, y: 1660, w: 190 }, { h: "bien-chi-duong", x: 1380, y: 1500, w: 70, tu: "sign", chan: [14, 10] },
    // bãi biển
    { h: "cay-dua", x: 170, y: 1880, w: 190, tu: "palm-tree" }, { h: "cay-dua", x: 650, y: 1900, w: 180, tu: "palm-tree" },
    { h: "cay-dua", x: 1880, y: 1885, w: 190, tu: "palm-tree" }, { h: "cay-dua", x: 2420, y: 1900, w: 180, tu: "palm-tree" },
    { h: "da", x: 1040, y: 1880, w: 70 }
  ],
  // từ mặc định theo hình (khi dòng vật không ghi tu)
  tuHinh: { "cay-tron": "tree", "cay-cao": "tree", "cay-hoa": "tree", "cay-tao": "apple-tree", "cay-dua": "palm-tree",
    "bui-xanh": "bush", "bui-hoa": "flower", "khom-hoa": "flower", "da": "rock" },

  // ---- người ----
  nguoi: [
    { id: "me", h: "me", x: 480, y: 1440, cao: 150, tu: "mom", ten: "Mom" },
    { id: "ong", h: "ong", x: 150, y: 1446, cao: 148, tu: "grandpa", ten: "Grandpa" },
    { id: "tho-banh", h: "tho-banh", x: 905, y: 1442, cao: 152, tu: "baker", ten: "Baker" },
    { id: "ba", h: "ba", x: 1500, y: 1444, cao: 140, tu: "grandma", ten: "Grandma" },
    { id: "co-ban-hang", h: "co-ban-hang", x: 1945, y: 1444, cao: 148, tu: "shopkeeper", ten: "Shopkeeper" },
    { id: "bo", h: "bo", x: 2120, y: 1444, cao: 155, tu: "dad", ten: "Dad" },
    { id: "co-hoa", h: "co-hoa", x: 1005, y: 776, cao: 150, tu: "teacher", ten: "Ms. Hoa" },
    { id: "canh-sat", h: "canh-sat", x: 640, y: 980, cao: 150, tu: "police", ten: "Officer" },
    { id: "nam", h: "nam", x: 1580, y: 790, cao: 112, tu: "friend", ten: "Nam" }
  ],
  chao: { me: "me-chao", ong: "ong-chao", "tho-banh": "banh-chao", ba: "ba-chao", "co-ban-hang": "cbh-chao", bo: "bo-chao",
    "co-hoa": "hoa-chao", "canh-sat": "cs-chao", nam: "nam-chao" },

  // ---- con vật ----
  thu: [
    { h: "cho", x: 650, y: 1560, w: 60, tu: "dog", di: [200, 1480, 1000, 1760] },
    { h: "meo", x: 560, y: 1388, w: 50, tu: "cat" },
    { h: "ga", x: 260, y: 1700, w: 54, tu: "hen", di: [180, 1600, 560, 1770] },
    { h: "ga", x: 380, y: 1650, w: 50, tu: "hen", di: [180, 1600, 560, 1770] },
    { h: "tho", x: 2100, y: 1700, w: 44, tu: "rabbit", di: [1900, 1620, 2400, 1780], nhay: true },
    { h: "soc", x: 2420, y: 470, w: 50, tu: "squirrel", di: [2250, 640, 2560, 720], nhay: true },
    { h: "vit-con", x: 2280, y: 520, w: 40, tu: "duckling", boi: true },
    { h: "vit-con", x: 2370, y: 548, w: 38, tu: "duckling", boi: true },
    { h: "vit-con", x: 2420, y: 505, w: 36, tu: "duckling", boi: true }
  ],
  buom: [[1180, 1540], [2470, 640], [300, 1600], [1600, 560], [2150, 1580]],   // chỗ bướm bay
  xe: [   // xe chạy trên đường lớn: lan "bac" chạy sang trái, "nam" chạy sang phải
    { h: "oto-do", w: 150, lan: "nam", x: 200, toc: 170, tu: "car" },
    { h: "taxi", w: 150, lan: "bac", x: 1500, toc: 160, tu: "taxi" },
    { h: "xe-tai", w: 165, lan: "nam", x: 1700, toc: 140, tu: "van" },
    { h: "oto-xanh", w: 150, lan: "bac", x: 2500, toc: 185, tu: "car" }
  ],
  lan: { bac: 850, nam: 910 },
  xeBuyt: { h: "xe-buyt-trai", w: 330, toc: 130, tram: [{ id: "tram-a", x: 2150 }, { id: "tram-b", x: 300 }] },

  batDau: [560, 1478],

  // ---- nhiệm vụ: mỗi bước = nói chuyện với ai + kịch bản ----
  // kịch bản: {noi: dòng} | {chon: [...], goi: dòng Kiki khi sai} | {nhan: món} | {dua: món} | {tim: món, so: n} | {thuong: true}
  nhiemVu: {
    "banh-mi": { ten: "Bánh mì cho mẹ", icon: "🍞", giao: "me", mon: "bread",
      buoc: [
        { ai: "me", viec: "Nói chuyện với mẹ", kb: [
          { noi: "me-chao" }, { noi: "me-1" },
          { chon: [{ loi: "be-ok-mom", dung: true }, { loi: "be-no", vui: "me-please" }] },
          { noi: "me-2" }, { kiki: "kiki-banh" } ] },
        { ai: "tho-banh", viec: "Mua bánh mì ở BAKERY", kb: [
          { noi: "banh-chao" }, { noi: "banh-1" },
          { chon: [{ loi: "be-bread", tu: "bread", hinh: "banh-mi", dung: true }, { loi: "be-cake", tu: "cake", hinh: "banh-kem", sai: "hmm" }, { loi: "be-apple", tu: "apple", hinh: "tao", sai: "hmm" }], goi: "kiki-banh-sai" },
          { noi: "banh-2" }, { nhan: "banh-mi" },
          { chon: [{ loi: "be-thank", dung: true }] },
          { noi: "banh-3" }, { kiki: "kiki-ve-me" } ] },
        { ai: "me", viec: "Mang bánh mì về cho mẹ", kb: [
          { chon: [{ loi: "be-here", dung: true }] }, { dua: "banh-mi" }, { noi: "me-3" }, { thuong: true } ] }
      ], cho: { me: "me-cho" } },
    "ten": { ten: "Chào cô giáo", icon: "🏫", giao: "co-hoa",
      buoc: [
        { ai: "co-hoa", viec: "Chào cô Hoa ở trường", kb: [
          { noi: "hoa-chao" }, { noi: "hoa-1" },
          { chon: [{ loi: "be-ten", dung: true }, { loi: "be-potato", vui: "hoa-potato" }], goi: "kiki-ten" },
          { noi: "hoa-2" },
          { chon: [{ loi: "be-nice", dung: true }] }, { thuong: true } ] }
      ] },
    "buom": { ten: "Tìm 3 chú bướm", icon: "🦋", giao: "nam", mon: "butterfly",
      buoc: [
        { ai: "nam", viec: "Gặp bạn Nam ở sân chơi", kb: [
          { noi: "nam-chao" }, { noi: "nam-1" },
          { chon: [{ loi: "be-letsgo", dung: true }, { loi: "be-ok", dung: true }] }, { kiki: "kiki-buom" } ] },
        { tim: "buom", so: 3, viec: "Tìm 3 chú bướm", xong: "kiki-ve-nam" },
        { ai: "nam", viec: "Quay lại gặp Nam", kb: [ { noi: "nam-2" }, { thuong: true } ] }
      ], cho: { nam: "nam-cho" } },
    "tao": { ten: "Táo cho bà", icon: "🍎", giao: "ba", mon: "apple",
      buoc: [
        { ai: "ba", viec: "Nói chuyện với bà", kb: [
          { noi: "ba-chao" }, { noi: "ba-1" },
          { chon: [{ loi: "be-sure", dung: true }] }, { noi: "ba-2" }, { kiki: "kiki-tao" } ] },
        { tim: "tao", so: 3, viec: "Hái 3 quả táo đỏ", xong: "kiki-ve-ba" },
        { ai: "ba", viec: "Mang táo về cho bà", kb: [
          { chon: [{ loi: "be-here-ba", dung: true }] }, { dua: "tao" }, { noi: "ba-3" }, { thuong: true } ] }
      ], cho: { ba: "ba-cho" } }
  },
  xongRoi: { me: "me-xong", "tho-banh": "banh-xong", nam: "nam-xong", "co-hoa": "hoa-xong", ba: "ba-xong" }
};
