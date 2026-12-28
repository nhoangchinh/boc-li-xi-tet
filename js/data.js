/* Dữ liệu mẫu, lời chúc Tết Đinh Mùi 2027 & bảng màu tờ lộc xuân */
window.LiXiData = (function () {
  const TET_2027_ISO = '2027-02-06T00:00:00+07:00'; // Mùng 1 Tết Đinh Mùi (Thứ Bảy, 06/02/2027)

  const PRESETS = [
    {
      id: 'family',
      label: 'Gia Đình Ấm Áp',
      desc: '10 bao · 1.600.000 đ',
      mode: 'pool',
      items: [
        { id: 'f-500', label: '500.000 đ', amount: 500000, count: 1, isSpecial: true },
        { id: 'f-200', label: '200.000 đ', amount: 200000, count: 2, isSpecial: false },
        { id: 'f-100', label: '100.000 đ', amount: 100000, count: 3, isSpecial: false },
        { id: 'f-50', label: '50.000 đ', amount: 50000, count: 4, isSpecial: false },
      ],
    },
    {
      id: 'friends',
      label: 'Hội Bạn Vui Vẻ',
      desc: '12 bao · 650.000 đ',
      mode: 'pool',
      items: [
        { id: 'fr-200', label: '200.000 đ', amount: 200000, count: 1, isSpecial: true },
        { id: 'fr-100', label: '100.000 đ', amount: 100000, count: 2, isSpecial: false },
        { id: 'fr-50', label: '50.000 đ', amount: 50000, count: 3, isSpecial: false },
        { id: 'fr-20', label: '20.000 đ', amount: 20000, count: 4, isSpecial: false },
        { id: 'fr-10', label: '10.000 đ', amount: 10000, count: 2, isSpecial: false },
      ],
    },
    {
      id: 'office',
      label: 'Tiệc Công Ty',
      desc: '16 bao · 1.520.000 đ',
      mode: 'pool',
      items: [
        { id: 'o-500', label: '500.000 đ', amount: 500000, count: 1, isSpecial: true },
        { id: 'o-200', label: '200.000 đ', amount: 200000, count: 2, isSpecial: false },
        { id: 'o-100', label: '100.000 đ', amount: 100000, count: 3, isSpecial: false },
        { id: 'o-50', label: '50.000 đ', amount: 50000, count: 4, isSpecial: false },
        { id: 'o-20', label: '20.000 đ', amount: 20000, count: 6, isSpecial: false },
      ],
    },
    {
      id: 'fun',
      label: 'Vui Là Chính',
      desc: '12 bao · 330.000 đ + Quà vui',
      mode: 'pool',
      items: [
        { id: 'v-100', label: '100.000 đ', amount: 100000, count: 1, isSpecial: true },
        { id: 'v-50', label: '50.000 đ', amount: 50000, count: 2, isSpecial: false },
        { id: 'v-20', label: '20.000 đ', amount: 20000, count: 4, isSpecial: false },
        { id: 'v-10', label: '10.000 đ', amount: 10000, count: 3, isSpecial: false },
        { id: 'v-gift', label: '1 Ly Trà Sữa Full Topping', amount: 0, count: 2, isSpecial: false },
      ],
    },
  ];

  // Các câu đối / chữ chúc trên bao lì xì (tất cả đều dùng tông đỏ sơn mài hài hòa, đảm bảo công bằng)
  const ENVELOPE_DESIGNS = [
    { phrase: 'PHÁT TÀI', sub: 'Đắc lộc khai xuân', tone: 'crimson', motif: 'medallion' },
    { phrase: 'AN KHANG', sub: 'Gia đạo bình an', tone: 'vermilion', motif: 'lotus' },
    { phrase: 'NHƯ Ý', sub: 'Vạn sự hanh thông', tone: 'burgundy', motif: 'cloud' },
    { phrase: 'THỊNH VƯỢNG', sub: 'Phú quý sung túc', tone: 'lacquer', motif: 'medallion' },
    { phrase: 'CÁT TƯỜNG', sub: 'Xuân sang rạng rỡ', tone: 'carmine', motif: 'blossom' },
    { phrase: 'BÌNH AN', sub: 'Sức khỏe dồi dào', tone: 'terracotta', motif: 'coin' },
    { phrase: 'ĐẮC LỘC', sub: 'Tài lộc gõ cửa', tone: 'crimson', motif: 'coin' },
    { phrase: 'ĐẠI CÁT', sub: 'May mắn ngập tràn', tone: 'burgundy', motif: 'blossom' },
    { phrase: 'VIÊN MÃN', sub: 'Tròn đầy hạnh phúc', tone: 'vermilion', motif: 'lotus' },
    { phrase: 'TẤN TÀI', sub: 'Sự nghiệp thăng hoa', tone: 'lacquer', motif: 'cloud' },
  ];

  const WISHES = [
    'Chúc năm mới Đinh Mùi 2027 an khang thịnh vượng, tiền vào như nước sông Đà, tiền ra nhỏ giọt như cà phê phin!',
    'Cung chúc tân xuân vạn sự như ý, tỷ sự như mơ, làm đâu thắng đó, đi đâu cũng gặp quý nhân.',
    'Năm mới chúc bạn sức khỏe dồi dào, tâm luôn an nhiên, nụ cười luôn nở trên môi suốt 365 ngày.',
    'Tết đến xuân về, chúc gia đình sum vầy ấm áp, tài lộc đầy nhà, phúc thọ song toàn.',
    'Chúc bạn năm Đinh Mùi rực rỡ như hoa mai ngày Tết, công việc thuận buồm xuôi gió, lương thưởng nhân đôi!',
    'Khai xuân đại cát! Chúc mọi dự định ấp ủ đều nở hoa, mọi ước mơ đều sớm chạm tay tới.',
    'Năm mới bình an nhé! Không lo âu, không deadline dí, chỉ có niềm vui, sức khỏe và thật nhiều lộc xuân.',
    'Chúc mừng năm mới! Tình duyên phơi phới, ví tiền rủng rỉnh, đi chơi xa gần đều bình an may mắn.',
    'Xuân Đinh Mùi chúc bạn học hành tấn tới, thi cử đỗ đạt cao, bảng điểm đẹp như tranh Đông Hồ.',
    'Một chữ Phúc ấm áp cả năm, một chữ Lộc tròn đầy sung túc, một chữ An theo suốt chặng đường.',
    'Chúc bạn mở cửa đón gió xuân, đón luôn cả may mắn, bình yên và những cơ hội bất ngờ tuyệt vời.',
    'Tân niên vạn phúc! Mọi điều không vui của năm cũ gửi lại ngoài hiên, năm mới chỉ toàn tin lành.',
    'Chúc cả nhà quanh năm no ấm, con cháu hiếu thảo, ông bà sống lâu trăm tuổi cùng con cháu.',
    'Lộc nhỏ đầu xuân mang theo duyên lành cả năm. Chúc bạn một năm Đinh Mùi bứt phá rực rỡ!',
    'Chúc bạn tiền tiêu không phải nghĩ, ngủ ngon không mộng mị, đi làm sếp quý đồng nghiệp thương.',
    'Đầu năm bốc được lộc son, quanh năm vui vẻ, đi đâu cũng gặp chuyện tốt lành ngoài mong đợi.',
    'Chúc năm mới vững tâm, bền chí, việc khó hóa dễ, việc lớn thành công viên mãn.',
    'Xuân sang cây cối đâm chồi, chúc bạn tài lộc sinh sôi nảy nở, đầu tư đâu sinh lời đó.',
    'Chúc bạn những ngày Tết thật thong dong bên người thương, ăn ngon ngủ kỹ, chẳng ngại gì cân nặng!',
    'Phúc lộc đầy tay, niềm vui đầy tim. Chúc mừng năm mới Đinh Mùi 2027 đại thắng lợi!',
    'Mong năm 2027 sẽ đối xử với bạn thật dịu dàng, mang đến những chuyến đi đáng nhớ và những người bạn chân thành.',
    'Hoa đào nở thắm, hoa mai khoe sắc — chúc cuộc sống bạn năm mới rực rỡ, tươi vui và trọn vẹn từng khoảnh khắc.',
  ];

  const SPECIAL_WISHES = [
    'Đại lộc đầu xuân! Bạn chính là người mở hàng mát tay nhất năm Đinh Mùi 2027 — cả năm may mắn nhân mười!',
    'Cực phẩm khai xuân! Chúc bạn năm mới bùng nổ tài lộc, đứng ở đâu cũng tỏa sáng rực rỡ.',
    'Trúng lớn rồi! Một năm Đinh Mùi vạn sự đại cát, cầu được ước thấy, giàu sang phú quý song hành!',
  ];

  function getNoteStyle(amount, isSpecial) {
    if (!amount || amount <= 0) {
      return { key: 'gift', badge: 'QUÀ XUÂN', accent: '#7D1720', bg: '#FDF0DC', ink: '#5C1118', border: '#D4A537' };
    }
    if (amount >= 500000) {
      return { key: 'n500', badge: isSpecial ? 'ĐẠI LỘC' : 'ĐẶC BIỆT', accent: '#0D5E70', bg: '#DAF2F6', ink: '#083E4A', border: '#1B8AA2' };
    }
    if (amount >= 200000) {
      return { key: 'n200', badge: 'PHÚ QUÝ', accent: '#A8421B', bg: '#FCE6DA', ink: '#6E270C', border: '#D26E44' };
    }
    if (amount >= 100000) {
      return { key: 'n100', badge: 'THỊNH VƯỢNG', accent: '#1E6B47', bg: '#DDF2E7', ink: '#10442B', border: '#3E9A6E' };
    }
    if (amount >= 50000) {
      return { key: 'n50', badge: 'CÁT TƯỜNG', accent: '#9A2A58', bg: '#FDE4EE', ink: '#651637', border: '#CA5B88' };
    }
    if (amount >= 20000) {
      return { key: 'n20', badge: 'BÌNH AN', accent: '#1D5C8C', bg: '#DFEEF9', ink: '#113A59', border: '#4A8EC1' };
    }
    return { key: 'n10', badge: 'KHAI XUÂN', accent: '#8A6714', bg: '#F8ECD0', ink: '#573F08', border: '#C9A238' };
  }

  function formatVND(value) {
    if (typeof value !== 'number' || isNaN(value) || value <= 0) return '0 đ';
    return value.toLocaleString('vi-VN') + ' đ';
  }

  function formatShortVND(value) {
    if (!value || value <= 0) return 'Quà';
    if (value >= 1000000) {
      const m = value / 1000000;
      return (Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')) + 'tr';
    }
    if (value >= 1000) {
      return Math.round(value / 1000) + 'k';
    }
    return value + 'đ';
  }

  return {
    TET_2027_ISO,
    PRESETS,
    ENVELOPE_DESIGNS,
    WISHES,
    SPECIAL_WISHES,
    getNoteStyle,
    formatVND,
    formatShortVND,
  };
})();
