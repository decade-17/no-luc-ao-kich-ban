/* eslint-disable no-unused-vars */
/**
 * cast_svg.js — Engine sân khấu lớp học thật cho vở kịch "NỖ LỰC ẢO"
 * Gồm: 11 nhân vật SVG cel-shaded, 16 sơ đồ blocking (STAGE_PLANS),
 * góc nhìn từ dưới lớp (renderClassroomFront) & sơ đồ mặt bằng từ trên xuống (renderClassroomTopDown).
 * Chạy 100% offline qua giao thức file:// (không dùng ES module).
 */
(function (root) {
  'use strict';

  const CHARACTERS = [
    {
      id: 'mc', name: 'MC (Dẫn chuyện)', short: 'MC', color: '#f59e0b', bg: '#fef3c7',
      look: 'Đồng phục trắng – quần navy, cầm micro & thẻ ghi chú',
      prop: 'Micro (hoặc bút làm mic giả), giấy ghi chú',
      vibe: 'Giọng bình luận viên thể thao, duy nhất được nói.',
    },
    {
      id: 'tech', name: 'Điều khiển Slide & SFX', short: 'Kỹ thuật', color: '#38bdf8', bg: '#e0f2fe',
      look: 'Đồng phục, tai nghe quanh cổ, ngồi sát laptop',
      prop: 'Laptop lớp + loa phát SFX (tại Bàn GV)',
      vibe: 'Nhạc trưởng nhịp điệu cả vở.',
    },
    {
      id: 'minh', name: 'Minh (Nhân vật chính)', short: 'Minh', color: '#3b82f6', bg: '#dbeafe',
      look: 'Tóc đen rối, áo trắng, quần xanh navy, cặp xanh',
      prop: 'Sách giáo khoa, vở, chai nước, cặp xanh',
      vibe: 'Biểu cảm cường điệu gấp 2–3 lần bình thường.',
    },
    {
      id: 'me', name: 'Mẹ', short: 'Mẹ', color: '#ec4899', bg: '#fce7f3',
      look: 'Tóc búi thấp, áo hoa kem dịu dàng → “cực mạnh”',
      prop: 'Thước kẻ (thanh kiếm), hộp bút (khay sữa)',
      vibe: 'Từ xúc động tự hào sang thất vọng kịch tính.',
    },
    {
      id: 'bo', name: 'Bố', short: 'Bố', color: '#64748b', bg: '#e2e8f0',
      look: 'Tóc cắt gọn, kính gọng đen mảnh, áo polo xám',
      prop: 'Quyển vở che mặt, “kính” bằng hai vòng tay, phấn',
      vibe: 'Ít động tác nhưng sát thương cực cao.',
    },
    {
      id: 'em', name: 'Em gái', short: 'Em gái', color: '#f472b6', bg: '#fdf2f8',
      look: 'Hai bím tóc cột nơ hồng, đồng phục váy xanh',
      prop: 'Tờ giấy vở viết “10” to đậm',
      vibe: 'Khoe điểm kiểu trẻ con, quay xe 180° cuối vở.',
    },
    {
      id: 'hung', name: 'Bạn thân – Hùng', short: 'Hùng', color: '#10b981', bg: '#d1fae5',
      look: 'Cao, tóc nâu dựng tinh nghịch, cổ áo hơi nới',
      prop: 'Vở, bút, tờ giấy viết “😂”',
      vibe: 'Lúc đầu cà khịa, cuối vở chen chân xin chỉ bài.',
    },
    {
      id: 'teo', name: 'Bạn cười – Tèo', short: 'Tèo', color: '#fb923c', bg: '#ffedd5',
      look: 'Tròn trịa, tóc cắt cua, biểu cảm vui nhộn',
      prop: 'Giấy vở vẽ meme “😂”',
      vibe: 'Cười lăn lộn chuyên nghiệp, cuối vở lạy “sư phụ”.',
    },
    {
      id: 'thay', name: 'Thầy Thông Thái', short: 'Thầy', color: '#0d9488', bg: '#ccfbf1',
      look: 'Kính chữ nhật, sơ mi xanh nhạt, áo gile xám',
      prop: 'Tờ giấy vở gấp tư (bí kíp), bút, áo khoác đồng phục',
      vibe: 'Điềm tĩnh, ấm áp, chỉ đúng cách học.',
    },
    {
      id: 'phone', name: 'Cậu Điện Thoại', short: 'Điện Thoại', color: '#8b5cf6', bg: '#ede9fe',
      look: 'Hoodie tím rộng trùm ngoài đồng phục, icon thông báo bay quanh',
      prop: 'Điện thoại thật (tắt chuông), cặp làm hộp cách ly',
      vibe: 'Vai nhân cách hóa cám dỗ — lém lỉnh, đáng yêu.',
    },
    {
      id: 'highlight', name: 'Quý bà Highlight', short: 'Highlight', color: '#eab308', bg: '#fef9c3',
      look: 'Áo cardigan vàng, nơ tóc vàng, bút dạ quang khổng lồ',
      prop: 'Bút cầm hai tay như cây cọ tô màu',
      vibe: 'Nhân cách hóa kiểu học “tô màu cả trang”.',
    },
  ];

  const CHAR_MAP = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Character drawing helpers (kept crisp & cel-shaded) ----
  function renderFace(expr, opts = {}) {
    const blush = opts.blush || expr === 'warm' || expr === 'laugh' || expr === 'cry';
    const sweat = opts.sweat || expr === 'shock' || expr === 'thinking';
    const glasses = opts.glasses;
    let eyes = '';
    let mouth = '';

    switch (expr) {
      case 'determined':
        eyes = `<path d="M-19,-8 L-6,-4" stroke="#1e1b2e" stroke-width="3" stroke-linecap="round"/>
                <path d="M19,-8 L6,-4" stroke="#1e1b2e" stroke-width="3" stroke-linecap="round"/>
                <ellipse cx="-12" cy="1" rx="5.5" ry="6" fill="#1e1b2e"/>
                <ellipse cx="12" cy="1" rx="5.5" ry="6" fill="#1e1b2e"/>
                <circle cx="-13.5" cy="-1.5" r="2.2" fill="#f59e0b"/>
                <circle cx="10.5" cy="-1.5" r="2.2" fill="#f59e0b"/>`;
        mouth = `<path d="M-7,15 Q0,11 7,15" fill="none" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 'shock':
        eyes = `<circle cx="-12" cy="0" r="8" fill="#fff" stroke="#1e1b2e" stroke-width="2.6"/>
                <circle cx="12" cy="0" r="8" fill="#fff" stroke="#1e1b2e" stroke-width="2.6"/>
                <circle cx="-12" cy="0" r="2.2" fill="#1e1b2e"/>
                <circle cx="12" cy="0" r="2.2" fill="#1e1b2e"/>
                <path d="M-19,-12 Q-12,-17 -6,-11" fill="none" stroke="#1e1b2e" stroke-width="2.5"/>
                <path d="M6,-11 Q12,-17 19,-12" fill="none" stroke="#1e1b2e" stroke-width="2.5"/>`;
        mouth = `<ellipse cx="0" cy="17" rx="7" ry="9" fill="#991b1b" stroke="#1e1b2e" stroke-width="2.4"/>`;
        break;
      case 'cry':
        eyes = `<path d="M-18,0 Q-12,-6 -6,0" fill="none" stroke="#1e1b2e" stroke-width="3" stroke-linecap="round"/>
                <path d="M6,0 Q12,-6 18,0" fill="none" stroke="#1e1b2e" stroke-width="3" stroke-linecap="round"/>
                <path d="M-12,3 L-14,19" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
                <path d="M12,3 L14,19" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`;
        mouth = `<path d="M-8,18 Q0,11 8,18" fill="none" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 'sleep':
        eyes = `<path d="M-18,1 Q-12,6 -6,1" fill="none" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M6,1 Q12,6 18,1" fill="none" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>`;
        mouth = `<ellipse cx="2" cy="14" rx="4.5" ry="5" fill="#f43f5e" stroke="#1e1b2e" stroke-width="2"/>
                 <path d="M6,15 Q16,20 12,28" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round" opacity="0.9"/>`;
        break;
      case 'deadpan':
        eyes = `<line x1="-19" y1="-4" x2="-5" y2="-4" stroke="#1e1b2e" stroke-width="3.2" stroke-linecap="round"/>
                <line x1="5" y1="-4" x2="19" y2="-4" stroke="#1e1b2e" stroke-width="3.2" stroke-linecap="round"/>
                <ellipse cx="-12" cy="1.5" rx="4.2" ry="3.2" fill="#1e1b2e"/>
                <ellipse cx="12" cy="1.5" rx="4.2" ry="3.2" fill="#1e1b2e"/>`;
        mouth = `<line x1="-7" y1="15" x2="7" y2="15" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 'angry':
        eyes = `<path d="M-20,-9 L-5,-2" stroke="#1e1b2e" stroke-width="3.4" stroke-linecap="round"/>
                <path d="M20,-9 L5,-2" stroke="#1e1b2e" stroke-width="3.4" stroke-linecap="round"/>
                <ellipse cx="-12" cy="2" rx="4.8" ry="5" fill="#1e1b2e"/>
                <ellipse cx="12" cy="2" rx="4.8" ry="5" fill="#1e1b2e"/>
                <circle cx="-13" cy="0" r="1.8" fill="#fff"/>
                <circle cx="11" cy="0" r="1.8" fill="#fff"/>`;
        mouth = `<path d="M-8,18 Q0,11 8,18 Z" fill="#991b1b" stroke="#1e1b2e" stroke-width="2.2"/>`;
        break;
      case 'laugh':
        eyes = `<path d="M-19,2 Q-12,-7 -5,2" fill="none" stroke="#1e1b2e" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M5,2 Q12,-7 19,2" fill="none" stroke="#1e1b2e" stroke-width="3.2" stroke-linecap="round"/>`;
        mouth = `<path d="M-11,10 Q0,27 11,10 Z" fill="#dc2626" stroke="#1e1b2e" stroke-width="2.4"/><path d="M-7,12 L7,12" stroke="#fff" stroke-width="2.4"/>`;
        break;
      case 'smug':
      case 'sly':
        eyes = `<path d="M-19,-6 Q-12,-9 -6,-5" fill="none" stroke="#1e1b2e" stroke-width="2.4"/>
                <path d="M6,-5 Q12,-9 19,-6" fill="none" stroke="#1e1b2e" stroke-width="2.4"/>
                <ellipse cx="-12" cy="1" rx="4.8" ry="4" fill="#1e1b2e"/>
                <ellipse cx="12" cy="1" rx="4.8" ry="4" fill="#1e1b2e"/>
                <circle cx="-13.5" cy="-0.5" r="1.6" fill="#fff"/>
                <circle cx="10.5" cy="-0.5" r="1.6" fill="#fff"/>`;
        mouth = `<path d="M-7,14 Q2,20 11,11" fill="none" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 'thinking':
        eyes = `<ellipse cx="-12" cy="0" rx="5" ry="5.5" fill="#1e1b2e"/>
                <ellipse cx="12" cy="0" rx="5" ry="5.5" fill="#1e1b2e"/>
                <circle cx="-10" cy="-2" r="2" fill="#fff"/>
                <circle cx="14" cy="-2" r="2" fill="#fff"/>
                <path d="M-19,-9 L-7,-7" stroke="#1e1b2e" stroke-width="2.4"/>
                <path d="M7,-11 Q13,-14 19,-9" fill="none" stroke="#1e1b2e" stroke-width="2.4"/>`;
        mouth = `<path d="M-5,15 Q0,13 5,15" fill="none" stroke="#1e1b2e" stroke-width="2.4" stroke-linecap="round"/>`;
        break;
      case 'repent':
        eyes = `<path d="M-18,-5 L-6,-9" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M18,-5 L6,-9" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>
                <ellipse cx="-12" cy="2" rx="4.5" ry="4.5" fill="#1e1b2e"/>
                <ellipse cx="12" cy="2" rx="4.5" ry="4.5" fill="#1e1b2e"/>
                <circle cx="-13" cy="0.5" r="1.8" fill="#fff"/>
                <circle cx="11" cy="0.5" r="1.8" fill="#fff"/>`;
        mouth = `<path d="M-6,16 Q0,12 6,16" fill="none" stroke="#1e1b2e" stroke-width="2.4" stroke-linecap="round"/>`;
        break;
      case 'wink':
        eyes = `<ellipse cx="-12" cy="1" rx="5.2" ry="6" fill="#1e1b2e"/>
                <circle cx="-13.5" cy="-1.2" r="2.2" fill="#fff"/>
                <path d="M5,1 Q12,-5 19,1" fill="none" stroke="#1e1b2e" stroke-width="3" stroke-linecap="round"/>`;
        mouth = `<path d="M-7,13 Q1,21 10,11" fill="none" stroke="#1e1b2e" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      default:
        eyes = `<ellipse cx="-12" cy="1" rx="5" ry="5.8" fill="#1e1b2e"/>
                <ellipse cx="12" cy="1" rx="5" ry="5.8" fill="#1e1b2e"/>
                <circle cx="-13.5" cy="-1.2" r="2.1" fill="#fff"/>
                <circle cx="10.5" cy="-1.2" r="2.1" fill="#fff"/>`;
        mouth = `<path d="M-8,13 Q0,20 8,13" fill="none" stroke="#1e1b2e" stroke-width="2.5" stroke-linecap="round"/>`;
        break;
    }

    const glassesSvg = glasses === 'rect'
      ? `<g fill="none" stroke="#1e293b" stroke-width="2.6">
           <rect x="-22" y="-7" width="19" height="14" rx="3" fill="#fff" fill-opacity="0.22"/>
           <rect x="3" y="-7" width="19" height="14" rx="3" fill="#fff" fill-opacity="0.22"/>
           <line x1="-3" y1="-1" x2="3" y2="-1"/>
         </g>`
      : glasses === 'thin'
        ? `<g fill="none" stroke="#0f172a" stroke-width="2.4">
             <circle cx="-12" cy="2" r="9.5" fill="#fff" fill-opacity="0.18"/>
             <circle cx="12" cy="2" r="9.5" fill="#fff" fill-opacity="0.18"/>
             <line x1="-2.5" y1="2" x2="2.5" y2="2"/>
           </g>`
        : glasses === 'hands'
          ? `<g fill="none" stroke="#fde2c4" stroke-width="5.5">
               <circle cx="-12" cy="2" r="10.5"/><circle cx="12" cy="2" r="10.5"/>
             </g>
             <g fill="none" stroke="#1e1b2e" stroke-width="2.2">
               <circle cx="-12" cy="2" r="13"/><circle cx="-12" cy="2" r="8"/>
               <circle cx="12" cy="2" r="13"/><circle cx="12" cy="2" r="8"/>
             </g>`
          : '';

    return `
      ${blush ? `<ellipse cx="-20" cy="8" rx="6" ry="3.2" fill="#fb7185" opacity="0.45"/><ellipse cx="20" cy="8" rx="6" ry="3.2" fill="#fb7185" opacity="0.45"/>` : ''}
      ${eyes}${mouth}${glassesSvg}
      ${sweat ? `<path d="M26,-16 Q32,-6 26,-1 Q20,-6 26,-16 Z" fill="#38bdf8" stroke="#1e1b2e" stroke-width="1.6"/>` : ''}
    `;
  }

  function renderHair(id) {
    switch (id) {
      case 'minh':
        return `<path d="M-34,-4 Q-38,-36 -10,-42 Q12,-46 32,-32 Q42,-16 34,-2 L26,-16 Q16,-28 8,-14 Q-2,-28 -10,-14 Q-20,-28 -28,-10 Z" fill="#1e293b" stroke="#1e1b2e" stroke-width="3" stroke-linejoin="round"/>
                <path d="M-12,-42 L-6,-52 L2,-40 M8,-43 L16,-51 L18,-38" fill="#1e293b" stroke="#1e1b2e" stroke-width="2.6" stroke-linejoin="round"/>`;
      case 'mc':
        return `<path d="M-33,-6 Q-34,-38 0,-42 Q34,-38 33,-6 L24,-18 Q10,-28 -2,-16 Q-14,-28 -26,-14 Z" fill="#334155" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'tech':
        return `<path d="M-34,-4 Q-36,-38 0,-42 Q36,-38 34,-4 L26,-16 Q12,-24 0,-18 Q-12,-24 -26,-16 Z" fill="#1f2937" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'me':
        return `<circle cx="0" cy="-42" r="14" fill="#1e1b2e" stroke="#1e1b2e" stroke-width="2.6"/>
                <path d="M-34,4 Q-38,-34 0,-40 Q38,-34 34,4 L26,-16 Q8,-28 -8,-22 Q-24,-24 -30,-8 Z" fill="#27272a" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-32,2 Q-34,20 -26,24 L-22,6 Z M32,2 Q34,20 26,24 L22,6 Z" fill="#27272a" stroke="#1e1b2e" stroke-width="2.4"/>`;
      case 'bo':
        return `<path d="M-33,-6 Q-34,-38 -2,-40 Q34,-38 33,-6 L25,-20 Q4,-30 -24,-18 Z" fill="#374151" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'em':
        return `<path d="M-30,-8 Q-54,-6 -50,26 Q-44,32 -36,16 Z" fill="#1e1b2e" stroke="#1e1b2e" stroke-width="2.6"/>
                <path d="M30,-8 Q54,-6 50,26 Q44,32 36,16 Z" fill="#1e1b2e" stroke="#1e1b2e" stroke-width="2.6"/>
                <circle cx="-33" cy="-8" r="7" fill="#f472b6" stroke="#1e1b2e" stroke-width="2"/>
                <circle cx="33" cy="-8" r="7" fill="#f472b6" stroke="#1e1b2e" stroke-width="2"/>
                <path d="M-33,-4 Q-35,-38 0,-40 Q35,-38 33,-4 L22,-18 Q6,-26 -6,-18 Q-18,-26 -28,-14 Z" fill="#1e293b" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'hung':
        return `<path d="M-34,-6 L-40,-24 L-22,-24 L-22,-42 L-6,-32 L6,-46 L16,-30 L32,-38 L28,-20 L40,-14 L32,-4 L18,-18 Q0,-26 -18,-18 Z" fill="#78350f" stroke="#1e1b2e" stroke-width="3" stroke-linejoin="round"/>`;
      case 'teo':
        return `<path d="M-33,-8 Q-33,-38 0,-40 Q33,-38 33,-8 L28,-18 Q0,-28 -28,-18 Z" fill="#475569" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'thay':
        return `<path d="M-33,-6 Q-34,-39 0,-41 Q34,-39 33,-6 L26,-20 Q12,-28 -4,-20 Q-16,-24 -26,-16 Z" fill="#1e293b" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'phone':
        return `<path d="M-40,-4 Q-44,-44 0,-48 Q44,-44 40,-4 L34,12 L-34,12 Z" fill="#7c3aed" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-31,-6 Q-32,-32 0,-36 Q32,-32 31,-6 L22,-18 Q4,-26 -22,-16 Z" fill="#1e293b" stroke="#1e1b2e" stroke-width="2.6"/>`;
      case 'highlight':
        return `<path d="M-34,12 Q-38,-36 0,-41 Q38,-36 34,12 L38,32 L-38,32 Z" fill="#451a03" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M12,-38 Q28,-48 34,-30 Q20,-24 12,-38 Z" fill="#facc15" stroke="#1e1b2e" stroke-width="2.4"/>
                <path d="M12,-38 Q20,-52 4,-44 Q8,-34 12,-38 Z" fill="#fde047" stroke="#1e1b2e" stroke-width="2.2"/>`;
      default: return '';
    }
  }

  function renderOutfit(id) {
    switch (id) {
      case 'me':
        return `<rect x="-24" y="34" width="48" height="58" rx="14" fill="#fef3c7" stroke="#1e1b2e" stroke-width="3"/>
                <circle cx="-10" cy="54" r="4" fill="#fb7185" opacity="0.7"/>
                <circle cx="10" cy="64" r="4.5" fill="#f472b6" opacity="0.7"/>
                <circle cx="-4" cy="76" r="3.5" fill="#fbbf24" opacity="0.75"/>
                <path d="M-24,90 L24,90 L30,136 L-30,136 Z" fill="#334155" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="-18" y="136" width="12" height="16" rx="4" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2.2"/>
                <rect x="6" y="136" width="12" height="16" rx="4" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2.2"/>`;
      case 'bo':
        return `<rect x="-27" y="34" width="54" height="58" rx="13" fill="#94a3b8" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-12,34 L0,48 L12,34" fill="#e2e8f0" stroke="#1e1b2e" stroke-width="2.4"/>
                <rect x="-24" y="90" width="20" height="54" rx="5" fill="#1e293b" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="4" y="90" width="20" height="54" rx="5" fill="#1e293b" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'thay':
        return `<rect x="-25" y="34" width="50" height="60" rx="12" fill="#e0f2fe" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-22,36 L-6,36 L0,62 L6,36 L22,36 L23,92 L-23,92 Z" fill="#64748b" stroke="#1e1b2e" stroke-width="2.6"/>
                <path d="M-4,38 L4,38 L2,68 L-2,68 Z" fill="#0d9488"/>
                <rect x="-21" y="92" width="18" height="54" rx="5" fill="#1e293b" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="3" y="92" width="18" height="54" rx="5" fill="#1e293b" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'phone':
        return `<rect x="-30" y="32" width="60" height="66" rx="18" fill="#8b5cf6" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-10,36 L-10,56 M10,36 L10,56" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>
                <rect x="-14" y="64" width="28" height="18" rx="6" fill="#6d28d9" stroke="#1e1b2e" stroke-width="2"/>
                <rect x="-20" y="96" width="16" height="48" rx="5" fill="#1e3a8a" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="4" y="96" width="16" height="48" rx="5" fill="#1e3a8a" stroke="#1e1b2e" stroke-width="3"/>`;
      case 'highlight':
        return `<rect x="-26" y="34" width="52" height="58" rx="13" fill="#fde047" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="-10" y="34" width="20" height="58" fill="#fff" stroke="#1e1b2e" stroke-width="2"/>
                <path d="M-24,90 L24,90 L30,130 L-30,130 Z" fill="#1e3a8a" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="-15" y="130" width="10" height="20" rx="4" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2.2"/>
                <rect x="5" y="130" width="10" height="20" rx="4" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2.2"/>`;
      case 'em':
        return `<rect x="-21" y="34" width="42" height="48" rx="11" fill="#fff" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-12,34 L0,48 L12,34 Z" fill="#f472b6" stroke="#1e1b2e" stroke-width="2"/>
                <path d="M-22,80 L22,80 L28,118 L-28,118 Z" fill="#1e3a8a" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="-14" y="118" width="9" height="26" rx="4" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2.2"/>
                <rect x="5" y="118" width="9" height="26" rx="4" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2.2"/>`;
      default: {
        const wide = id === 'teo' ? 30 : 24;
        const badge = id === 'minh' ? '#2563eb' : id === 'mc' ? '#f59e0b' : id === 'hung' ? '#10b981' : id === 'teo' ? '#fb923c' : '#38bdf8';
        return `${id === 'minh' ? `<rect x="-31" y="38" width="14" height="40" rx="6" fill="#2563eb" stroke="#1e1b2e" stroke-width="2.4"/><rect x="17" y="38" width="14" height="40" rx="6" fill="#2563eb" stroke="#1e1b2e" stroke-width="2.4"/>` : ''}
                <rect x="${-wide}" y="34" width="${wide * 2}" height="56" rx="13" fill="#fff" stroke="#1e1b2e" stroke-width="3"/>
                <path d="M-12,34 L0,48 L12,34" fill="#e2e8f0" stroke="#1e1b2e" stroke-width="2.2"/>
                <rect x="6" y="49" width="10" height="7" rx="2" fill="${badge}" opacity="0.9"/>
                ${id === 'tech' ? `<path d="M-18,32 Q0,54 18,32" fill="none" stroke="#1e293b" stroke-width="5"/><rect x="-24" y="28" width="11" height="15" rx="4" fill="#38bdf8" stroke="#1e1b2e" stroke-width="2"/><rect x="13" y="28" width="11" height="15" rx="4" fill="#38bdf8" stroke="#1e1b2e" stroke-width="2"/>` : ''}
                <rect x="${-wide + 3}" y="88" width="${wide - 5}" height="56" rx="5" fill="#1e3a8a" stroke="#1e1b2e" stroke-width="3"/>
                <rect x="2" y="88" width="${wide - 5}" height="56" rx="5" fill="#1e3a8a" stroke="#1e1b2e" stroke-width="3"/>`;
      }
    }
  }

  function renderProp(prop) {
    switch (prop) {
      case 'mic':
        return `<g transform="translate(36,24) rotate(-25)"><rect x="-3" y="0" width="6" height="28" rx="3" fill="#334155" stroke="#1e1b2e" stroke-width="2"/><circle cx="0" cy="-4" r="9" fill="#94a3b8" stroke="#1e1b2e" stroke-width="2.2"/></g>`;
      case 'ruler':
        return `<g transform="translate(36,36) rotate(-32)"><rect x="-5" y="-56" width="12" height="74" rx="2" fill="#f59e0b" stroke="#1e1b2e" stroke-width="2.4"/><line x1="-5" y1="-44" x2="1" y2="-44" stroke="#1e1b2e" stroke-width="1.6"/><line x1="-5" y1="-32" x2="1" y2="-32" stroke="#1e1b2e" stroke-width="1.6"/><line x1="-5" y1="-20" x2="1" y2="-20" stroke="#1e1b2e" stroke-width="1.6"/></g>`;
      case 'tray':
        return `<g transform="translate(38,44)"><rect x="-14" y="0" width="38" height="14" rx="4" fill="#38bdf8" stroke="#1e1b2e" stroke-width="2.4"/><line x1="-14" y1="6" x2="24" y2="6" stroke="#fff" stroke-width="2"/></g>`;
      case 'handflower':
        return `<g transform="translate(36,38)"><path d="M-8,8 Q0,-12 8,8 Z" fill="#f472b6" stroke="#1e1b2e" stroke-width="2"/><circle cx="-6" cy="-6" r="6" fill="#fda4af"/><circle cx="6" cy="-6" r="6" fill="#fde047"/><circle cx="0" cy="-12" r="6" fill="#f472b6"/></g>`;
      case 'notebook':
        return `<g transform="translate(-32,44)"><rect x="0" y="0" width="64" height="36" rx="3" fill="#f8fafc" stroke="#1e1b2e" stroke-width="2.6"/><line x1="32" y1="0" x2="32" y2="36" stroke="#94a3b8" stroke-width="2"/></g>`;
      case 'paper10':
        return `<g transform="translate(30,22) rotate(10)"><rect x="-18" y="-26" width="38" height="48" rx="3" fill="#fff" stroke="#1e1b2e" stroke-width="2.4"/><text x="1" y="6" text-anchor="middle" font-size="24" font-weight="900" fill="#dc2626">10</text></g>`;
      case 'paper9':
        return `<g transform="translate(30,20) rotate(-6)"><rect x="-20" y="-26" width="42" height="50" rx="3" fill="#fefce8" stroke="#1e1b2e" stroke-width="2.4"/><text x="1" y="7" text-anchor="middle" font-size="21" font-weight="900" fill="#059669">9.0</text></g>`;
      case 'paper45':
        return `<g transform="translate(30,24) rotate(8)"><rect x="-20" y="-26" width="42" height="50" rx="3" fill="#fff1f2" stroke="#1e1b2e" stroke-width="2.4"/><text x="1" y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#dc2626">4.5</text></g>`;
      case 'meme':
        return `<g transform="translate(30,18) rotate(-8)"><rect x="-22" y="-22" width="44" height="42" rx="6" fill="#fef08a" stroke="#1e1b2e" stroke-width="2.4"/><text x="0" y="9" text-anchor="middle" font-size="26">😂</text></g>`;
      case 'scroll':
        return `<g transform="translate(32,36)"><rect x="-12" y="-18" width="28" height="36" rx="4" fill="#fef3c7" stroke="#1e1b2e" stroke-width="2.2"/><line x1="-6" y1="-8" x2="10" y2="-8" stroke="#b45309" stroke-width="2"/><line x1="-6" y1="0" x2="10" y2="0" stroke="#b45309" stroke-width="2"/><line x1="-6" y1="8" x2="8" y2="8" stroke="#b45309" stroke-width="2"/></g>`;
      case 'phone':
        return `<g transform="translate(34,26) rotate(12)"><rect x="-11" y="-20" width="22" height="38" rx="5" fill="#0f172a" stroke="#1e1b2e" stroke-width="2.2"/><rect x="-8" y="-15" width="16" height="26" rx="2" fill="#38bdf8"/><circle cx="11" cy="-18" r="6" fill="#ef4444"/></g>`;
      case 'highlighter':
        return `<g transform="translate(36,24) rotate(-38)"><rect x="-8" y="-44" width="18" height="68" rx="4" fill="#facc15" stroke="#1e1b2e" stroke-width="2.6"/><polygon points="-8,-44 10,-44 4,-60 -8,-54" fill="#fef08a" stroke="#1e1b2e" stroke-width="2.2"/></g>`;
      case 'laptop':
        return `<g transform="translate(-32,48)"><polygon points="6,0 58,0 64,26 0,26" fill="#cbd5e1" stroke="#1e1b2e" stroke-width="2.4"/><rect x="8" y="2" width="48" height="20" rx="2" fill="#0ea5e9"/></g>`;
      case 'thumbsup':
        return `<g transform="translate(36,24)" class="anim-bob"><circle cx="0" cy="0" r="17" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/><text x="0" y="7" text-anchor="middle" font-size="22">👍</text></g>`;
      case 'lightbulb':
        return `<g transform="translate(0,-72)" class="anim-pulse"><circle cx="0" cy="0" r="18" fill="#fef08a" stroke="#ca8a04" stroke-width="2.6"/><rect x="-7" y="14" width="14" height="8" rx="2" fill="#94a3b8" stroke="#1e1b2e" stroke-width="2"/><path d="M0,-28 L0,-22 M22,-18 L18,-14 M-22,-18 L-18,-14 M26,0 L20,0 M-26,0 L-20,0" stroke="#facc15" stroke-width="3" stroke-linecap="round"/></g>`;
      case 'chalk':
        return `<g transform="translate(34,26)"><rect x="0" y="-4" width="22" height="7" rx="3" fill="#fff" stroke="#1e1b2e" stroke-width="1.8"/></g>`;
      case 'jacket':
        return `<g transform="translate(-26,44)"><rect x="0" y="0" width="52" height="22" rx="8" fill="#cbd5e1" stroke="#1e1b2e" stroke-width="2.2"/></g>`;
      default: return '';
    }
  }

  function renderChar(id, opts = {}) {
    const meta = CHAR_MAP[id] || CHAR_MAP.minh;
    const x = opts.x ?? 640;
    const y = opts.y ?? 420;
    const scale = opts.scale ?? 1;
    const flip = opts.flip ? -1 : 1;
    const expr = opts.expr || 'warm';
    const prop = opts.prop || null;
    const anim = opts.anim || '';
    const isHighlighted = opts.selectedRole && opts.selectedRole === id;
    const isDimmed = opts.selectedRole && opts.selectedRole !== id;
    const showLabel = opts.showLabels || isHighlighted;
    const rotate = opts.rotate || 0;
    const glasses = opts.glasses || (id === 'thay' ? 'rect' : id === 'bo' ? 'thin' : null);

    const arms = opts.arms === 'up'
      ? `<path d="M-24,42 L-42,10 M24,42 L42,10" stroke="#fde2c4" stroke-width="11" stroke-linecap="round"/>`
      : opts.arms === 'point'
        ? `<path d="M-24,42 L-34,70 M24,42 L52,24" stroke="#fde2c4" stroke-width="11" stroke-linecap="round"/>`
        : opts.arms === 'pray'
          ? `<path d="M-22,46 Q-8,62 -2,52 M22,46 Q8,62 2,52" fill="none" stroke="#fde2c4" stroke-width="10" stroke-linecap="round"/>`
          : opts.arms === 'bow'
            ? `<path d="M-22,42 L-16,74 M22,42 L16,74" stroke="#fde2c4" stroke-width="10" stroke-linecap="round"/>`
            : `<path d="M-24,44 L-32,74 M24,44 L32,74" stroke="#fde2c4" stroke-width="10" stroke-linecap="round"/>`;

    const badgeText = opts.label || meta.short;
    const badgeColor = isHighlighted ? '#fbbf24' : meta.color;
    const bw = Math.max(76, badgeText.length * 10.5 + 24);

    return `
      <g class="char-node ${isDimmed ? 'char-dim' : ''}" data-role="${id}" transform="translate(${x},${y}) scale(${scale})">
        ${isHighlighted ? `<ellipse cx="0" cy="146" rx="50" ry="13" fill="none" stroke="#fbbf24" stroke-width="5" class="anim-pulse"/>` : ''}
        <ellipse cx="0" cy="146" rx="34" ry="8" fill="#0f172a" opacity="0.28"/>
        <g class="${anim}" style="transform-origin:0px 140px">
          <g transform="scale(${flip},1) rotate(${rotate})">
            ${arms}${renderOutfit(id)}
            <g transform="translate(0,0)">
              <circle cx="0" cy="0" r="32" fill="#fde2c4" stroke="#1e1b2e" stroke-width="3"/>
              ${renderFace(expr, { glasses, sweat: opts.sweat, blush: opts.blush })}
              ${renderHair(id)}
            </g>
            ${prop ? renderProp(prop) : ''}
          </g>
        </g>
        ${showLabel ? `
          <g transform="translate(0,${opts.labelY ?? -68})">
            <rect x="${-bw / 2}" y="-14" width="${bw}" height="24" rx="12" fill="#0f172a" fill-opacity="0.90" stroke="${badgeColor}" stroke-width="2.2"/>
            <text x="0" y="3" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="13" font-weight="800" fill="#fff">${esc(badgeText)}</text>
          </g>` : ''}
      </g>`;
  }

  function renderPortrait(id) {
    const meta = CHAR_MAP[id];
    if (!meta) return '';
    const defaultExpr = {
      mc: 'wink', tech: 'warm', minh: 'determined', me: 'angry', bo: 'deadpan',
      em: 'smug', hung: 'laugh', teo: 'laugh', thay: 'warm', phone: 'sly', highlight: 'smug',
    }[id] || 'warm';
    const defaultProp = {
      mc: 'mic', tech: 'laptop', minh: null, me: 'ruler', bo: 'notebook',
      em: 'paper10', hung: 'meme', teo: 'meme', thay: 'scroll', phone: 'phone', highlight: 'highlighter',
    }[id] || null;
    return `<svg viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(meta.name)}">
      <defs><linearGradient id="bg_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${meta.bg}"/><stop offset="100%" stop-color="#fff"/></linearGradient></defs>
      <rect width="180" height="200" rx="14" fill="url(#bg_${id})"/>
      <circle cx="90" cy="84" r="64" fill="${meta.color}" opacity="0.18"/>
      ${renderChar(id, { x: 86, y: 78, scale: 0.92, expr: defaultExpr, prop: defaultProp, showLabels: false })}
    </svg>`;
  }

  // ---- Movable Classroom Furniture & Props ----
  function drawFrontDesk(d, showLabels) {
    const w = d.fw || 150;
    const h = 68;
    const stroke = d.moved ? '#f59e0b' : '#1e1b2e';
    const strokeW = d.moved ? 4 : 3;
    return `
      <g transform="translate(${d.fx},${d.fy})">
        <ellipse cx="${w / 2}" cy="${h + 6}" rx="${w * 0.48}" ry="8" fill="#0f172a" opacity="0.22"/>
        ${d.moved ? `<rect x="-6" y="-8" width="${w + 12}" height="${h + 14}" rx="8" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="8 5" class="anim-pulse"/>` : ''}
        <rect x="8" y="16" width="10" height="${h - 12}" rx="2" fill="#475569" stroke="#1e1b2e" stroke-width="2.2"/>
        <rect x="${w - 18}" y="16" width="10" height="${h - 12}" rx="2" fill="#475569" stroke="#1e1b2e" stroke-width="2.2"/>
        <rect x="14" y="34" width="${w - 28}" height="10" rx="2" fill="#92400e" stroke="#1e1b2e" stroke-width="1.8"/>
        <rect x="0" y="0" width="${w}" height="18" rx="4" fill="#d97706" stroke="${stroke}" stroke-width="${strokeW}"/>
        <rect x="4" y="2" width="${w - 8}" height="6" rx="2" fill="#fbbf24" opacity="0.55"/>
        ${d.book === 'open' ? `<g transform="translate(${w * 0.24},-9)"><path d="M0,9 Q16,2 30,7 L30,17 Q16,12 0,17 Z" fill="#fffbeb" stroke="#1e1b2e" stroke-width="2"/><path d="M60,9 Q44,2 30,7 L30,17 Q44,12 60,17 Z" fill="#fffbeb" stroke="#1e1b2e" stroke-width="2"/></g>` : ''}
        ${d.book === 'yellow' ? `<g transform="translate(${w * 0.24},-9)"><path d="M0,9 Q16,2 30,7 L30,17 Q16,12 0,17 Z" fill="#fef08a" stroke="#1e1b2e" stroke-width="2"/><path d="M60,9 Q44,2 30,7 L30,17 Q44,12 60,17 Z" fill="#fde047" stroke="#1e1b2e" stroke-width="2"/></g>` : ''}
        ${d.book === 'closed' ? `<rect x="${w * 0.28}" y="-11" width="52" height="11" rx="2" fill="#0d9488" stroke="#1e1b2e" stroke-width="2"/>` : ''}
        ${d.bottle ? `<g transform="translate(${w - 28},-24)"><rect x="2" y="0" width="8" height="4" rx="1" fill="#0284c7"/><rect x="0" y="4" width="12" height="20" rx="3" fill="#bae6fd" stroke="#1e1b2e" stroke-width="1.8"/></g>` : ''}
        ${d.papers ? `<rect x="18" y="-6" width="34" height="7" rx="1" fill="#fff" stroke="#1e1b2e" stroke-width="1.6" transform="rotate(-5 35 -2)"/>` : ''}
        ${showLabels ? `<rect x="${w / 2 - 36}" y="22" width="72" height="20" rx="6" fill="${d.moved ? '#b45309' : '#0f172a'}" fill-opacity="0.9"/><text x="${w / 2}" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fde68a">${esc(d.id)}</text>` : ''}
      </g>`;
  }

  function drawFrontChair(ch, showLabels) {
    return `
      <g transform="translate(${ch.fx},${ch.fy})">
        <rect x="-18" y="-22" width="36" height="32" rx="4" fill="#92400e" stroke="${ch.moved ? '#fbbf24' : '#1e1b2e'}" stroke-width="${ch.moved ? 3 : 2.2}"/>
        <rect x="-20" y="8" width="40" height="8" rx="3" fill="#b45309" stroke="#1e1b2e" stroke-width="2"/>
        <line x1="-15" y1="16" x2="-15" y2="38" stroke="#475569" stroke-width="5"/>
        <line x1="15" y1="16" x2="15" y2="38" stroke="#475569" stroke-width="5"/>
        ${ch.hasBackpack ? drawBackpack(0, -14, 0.85, { face: true, nod: true }) : ''}
        ${showLabels ? `<text x="0" y="29" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fde68a">${esc(ch.id)}</text>` : ''}
      </g>`;
  }

  function drawBackpack(x, y, scale = 1, opts = {}) {
    return `
      <g transform="translate(${x},${y}) scale(${scale})">
        <g class="${opts.shake ? 'anim-knock' : ''} ${opts.nod ? 'anim-nod' : ''}" style="transform-origin:0px 10px">
          <ellipse cx="0" cy="34" rx="24" ry="7" fill="#0f172a" opacity="0.25"/>
          <path d="M-15,-20 Q-24,-32 -11,-32 Q0,-32 11,-32 Q24,-32 15,-20" fill="none" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/>
          <rect x="-24" y="-24" width="48" height="54" rx="14" fill="#2563eb" stroke="#1e1b2e" stroke-width="2.8"/>
          <rect x="-16" y="2" width="32" height="20" rx="6" fill="#1e40af" stroke="#1e1b2e" stroke-width="2"/>
          <line x1="-16" y1="8" x2="16" y2="8" stroke="#fbbf24" stroke-width="2.6" stroke-dasharray="5 3"/>
          ${opts.face ? `<circle cx="-7" cy="-8" r="2.4" fill="#1e1b2e"/><circle cx="7" cy="-8" r="2.4" fill="#1e1b2e"/><path d="M-5,-1 Q0,3 5,-1" fill="none" stroke="#1e1b2e" stroke-width="2"/>` : ''}
          ${opts.handOut ? `<g class="anim-wave" style="transform-origin:18px 6px" transform="translate(16,4)"><rect x="0" y="-6" width="20" height="12" rx="5" fill="#8b5cf6" stroke="#1e1b2e" stroke-width="2"/><circle cx="22" cy="0" r="8" fill="#fde2c4" stroke="#1e1b2e" stroke-width="2"/></g>` : ''}
        </g>
      </g>`;
  }

  // ---- Shared Classroom Blocking & Furniture Data (16 scenes) ----
  const DESK_PARK_B2 = { id: 'Bàn 2', fx: 990, fy: 472, fw: 120, tx: 750, ty: 270, tw: 70, th: 42, angle: 90, moved: false };
  const STAGE_PLANS = [
    // 0: Mở màn (S1)
    {
      slideCode: 'S1', slideImg: '01_title_split.jpg', slideHeadline: 'NỖ LỰC ẢO',
      furnitureChanged: true,
      logisticsNote: 'Xếp sẵn TRƯỚC GIỜ DIỄN: đặt Bàn 1 + Ghế G1 chếch 45° bên trái bục giảng. Cất Bàn 2 + Ghế G2/G3/G4 gọn ở Khu chờ (bên phải). Kỹ thuật ngồi Bàn GV trái.',
      desks: [
        { id: 'Bàn 1', fx: 268, fy: 478, fw: 152, tx: 225, ty: 245, tw: 108, th: 50, angle: 0, moved: true, book: 'open', bottle: true },
        { ...DESK_PARK_B2, moved: true },
      ],
      chairs: [
        { id: 'G1', fx: 344, fy: 468, tx: 279, ty: 196, moved: true },
        { id: 'G2', fx: 1020, fy: 458, tx: 758, ty: 340, moved: true },
        { id: 'G3', fx: 1070, fy: 458, tx: 758, ty: 382, moved: true },
      ],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 545, fy: 406, scale: 0.90, expr: 'wink', prop: 'mic', arms: 'up', anim: 'anim-bob', tx: 420, ty: 350, deg: 180 },
        { id: 'minh', fx: 448, fy: 374, scale: 0.76, expr: 'determined', arms: 'up', tx: 330, ty: 205, deg: 180 },
        { id: 'me', fx: 370, fy: 376, scale: 0.74, expr: 'angry', prop: 'ruler', tx: 265, ty: 205, deg: 180 },
        { id: 'bo', fx: 294, fy: 376, scale: 0.74, expr: 'deadpan', prop: 'notebook', tx: 200, ty: 205, deg: 180 },
        { id: 'em', fx: 626, fy: 386, scale: 0.68, expr: 'smug', prop: 'paper10', tx: 485, ty: 205, deg: 180 },
        { id: 'thay', fx: 702, fy: 374, scale: 0.76, expr: 'warm', prop: 'scroll', tx: 545, ty: 205, deg: 180 },
        { id: 'hung', fx: 782, fy: 376, scale: 0.74, expr: 'laugh', prop: 'meme', tx: 605, ty: 205, deg: 180 },
        { id: 'teo', fx: 856, fy: 380, scale: 0.72, expr: 'laugh', tx: 660, ty: 205, deg: 180 },
        { id: 'phone', fx: 932, fy: 378, scale: 0.72, expr: 'sly', prop: 'phone', tx: 710, ty: 205, deg: 180 },
        { id: 'highlight', fx: 1006, fy: 376, scale: 0.72, expr: 'smug', prop: 'highlighter', tx: 750, ty: 245, deg: 210 },
      ],
      waiting: [],
      arrows: [{ fp: 'M545,495 L545,550', tp: 'M420,310 L420,368', label: 'MC tiến lên', color: '#f59e0b' }],
    },
    // 1: Sáng: Highlight (S2)
    {
      slideCode: 'S2', slideImg: '02_phong_buoi_sang.jpg', slideHeadline: '07:00 SÁNG',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Đặt sẵn sách giáo khoa + bút + chai nước trên Bàn 1. Quý bà Highlight chuẩn bị cây bút dạ quang cầm 2 tay.',
      desks: [
        { id: 'Bàn 1', fx: 290, fy: 476, fw: 162, tx: 225, ty: 245, tw: 108, th: 50, angle: 0, moved: false, book: 'yellow', bottle: true },
        { ...DESK_PARK_B2 },
      ],
      chairs: [{ id: 'G1', fx: 371, fy: 468, tx: 279, ty: 196, moved: false }],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 198, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 315, deg: 135 },
        { id: 'minh', fx: 370, fy: 388, scale: 0.86, expr: 'determined', anim: 'anim-bob', tx: 279, ty: 215, deg: 180 },
        { id: 'highlight', fx: 478, fy: 378, scale: 0.84, expr: 'smug', prop: 'highlighter', anim: 'anim-wave', tx: 365, ty: 205, deg: 215 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'thay', 'phone'],
      arrows: [{ fp: 'M570,400 Q525,365 480,395', tp: 'M690,260 Q520,210 390,210', label: 'Highlight vào sau lưng Minh', color: '#eab308' }],
    },
    // 2: Chiều: Điện Thoại (S3)
    {
      slideCode: 'S3', slideImg: '03_phong_buoi_chieu.jpg', slideHeadline: '15:30 CHIỀU',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Quý bà Highlight lùi về Khu chờ. Cậu Điện Thoại cầm điện thoại thật (nhớ tắt chuông!).',
      desks: [
        { id: 'Bàn 1', fx: 290, fy: 476, fw: 162, tx: 225, ty: 245, tw: 108, th: 50, angle: 0, moved: false, book: 'yellow', bottle: true },
        { ...DESK_PARK_B2 },
      ],
      chairs: [{ id: 'G1', fx: 371, fy: 468, tx: 279, ty: 196, moved: false }],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 198, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 315, deg: 135 },
        { id: 'minh', fx: 370, fy: 388, scale: 0.86, expr: 'thinking', sweat: true, anim: 'anim-shake', tx: 279, ty: 215, deg: 145 },
        { id: 'phone', fx: 492, fy: 388, scale: 0.86, expr: 'sly', prop: 'phone', flip: true, anim: 'anim-bob', tx: 370, ty: 255, deg: 265 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'thay', 'highlight'],
      arrows: [{ fp: 'M690,415 Q590,395 510,415', tp: 'M710,305 Q550,275 400,255', label: 'Điện Thoại rón rén lại', color: '#8b5cf6' }],
    },
    // 3: Đêm: Ngủ gục 2h (S3→S4)
    {
      slideCode: 'S4', slideImg: '04_phong_dem_khuya.jpg', slideHeadline: '02:00 AM',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Mẹ cầm hộp bút giả làm khay sữa bước ra từ Khu chờ rồi rón rén rút lui.',
      desks: [
        { id: 'Bàn 1', fx: 290, fy: 476, fw: 162, tx: 225, ty: 245, tw: 108, th: 50, angle: 0, moved: false, book: 'yellow', bottle: true },
        { ...DESK_PARK_B2 },
      ],
      chairs: [{ id: 'G1', fx: 371, fy: 468, tx: 279, ty: 196, moved: false }],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 198, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 315, deg: 135 },
        { id: 'minh', fx: 370, fy: 398, scale: 0.86, expr: 'sleep', rotate: 16, anim: 'anim-nod', tx: 279, ty: 225, deg: 180 },
        { id: 'me', fx: 560, fy: 388, scale: 0.84, expr: 'warm', blush: true, prop: 'tray', flip: true, anim: 'anim-bob', tx: 455, ty: 275, deg: 275 },
      ],
      waiting: ['bo', 'em', 'hung', 'teo', 'thay', 'phone', 'highlight'],
      arrows: [{ fp: 'M760,410 L595,410', tp: 'M715,320 L485,280', label: 'Mẹ bưng khay vào', color: '#ec4899' }],
    },
    // 4: Ngày phát bài (S5) [MOVE!]
    {
      slideCode: 'S5', slideImg: '05_lop_hoc_tra_bai.jpg', slideHeadline: 'KẾT QUẢ THI',
      furnitureChanged: true,
      logisticsNote: '⚡ CHUYỂN BÀN GHẾ (3 giây): Hùng & Tèo khiêng Bàn 2 + Ghế G2, G3 từ Khu chờ ra bên PHẢI giữa sân khấu tạo thành 2 bàn lớp học. Thầy cầm xấp bài giấy vở (có tờ 4.5 viết sẵn).',
      desks: [
        { id: 'Bàn 1', fx: 280, fy: 476, fw: 152, tx: 215, ty: 265, tw: 108, th: 50, angle: 0, moved: false, papers: true },
        { id: 'Bàn 2', fx: 675, fy: 476, fw: 158, tx: 485, ty: 265, tw: 120, th: 50, angle: 0, moved: true, papers: true },
      ],
      chairs: [
        { id: 'G1', fx: 356, fy: 468, tx: 269, ty: 218, moved: false },
        { id: 'G2', fx: 720, fy: 468, tx: 515, ty: 218, moved: true },
        { id: 'G3', fx: 790, fy: 468, tx: 575, ty: 218, moved: true },
      ],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 125, ty: 335, deg: 135 },
        { id: 'minh', fx: 356, fy: 388, scale: 0.86, expr: 'thinking', sweat: true, anim: 'anim-shake', tx: 269, ty: 235, deg: 180 },
        { id: 'thay', fx: 492, fy: 384, scale: 0.86, expr: 'deadpan', flip: true, prop: 'scroll', tx: 375, ty: 255, deg: 260 },
        { id: 'hung', fx: 716, fy: 386, scale: 0.84, expr: 'warm', prop: 'paper9', tx: 515, ty: 225, deg: 180 },
        { id: 'teo', fx: 796, fy: 388, scale: 0.84, expr: 'laugh', prop: 'paper10', tx: 575, ty: 225, deg: 180 },
      ],
      waiting: ['me', 'bo', 'em', 'phone', 'highlight'],
      arrows: [{ fp: 'M980,485 L835,485', tp: 'M745,270 L615,270', label: 'Đẩy Bàn 2 ra', color: '#f59e0b' }, { fp: 'M655,392 L515,392', tp: 'M530,305 L395,265', label: 'Thầy đi phát bài', color: '#0d9488' }],
    },
    // 5: Sốc điểm 4.5 (S6)
    {
      slideCode: 'S6', slideImg: '06_set_danh_ngang_tai.jpg', slideHeadline: '4.5',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Minh cầm sẵn tờ giấy vở viết “4.5” đỏ đậm, quay hẳn ra cả lớp khi đứng hình.',
      desks: [
        { id: 'Bàn 1', fx: 280, fy: 476, fw: 152, tx: 215, ty: 265, tw: 108, th: 50, angle: 0, moved: false },
        { id: 'Bàn 2', fx: 675, fy: 476, fw: 158, tx: 485, ty: 265, tw: 120, th: 50, angle: 0, moved: false, papers: true },
      ],
      chairs: [
        { id: 'G1', fx: 356, fy: 468, tx: 269, ty: 218, moved: false },
        { id: 'G2', fx: 720, fy: 468, tx: 515, ty: 218, moved: false },
        { id: 'G3', fx: 790, fy: 468, tx: 575, ty: 218, moved: false },
      ],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'shock', prop: 'mic', tx: 125, ty: 335, deg: 135 },
        { id: 'minh', fx: 465, fy: 382, scale: 0.94, expr: 'shock', prop: 'paper45', anim: 'anim-shake', tx: 355, ty: 300, deg: 180 },
        { id: 'thay', fx: 605, fy: 386, scale: 0.82, expr: 'deadpan', tx: 435, ty: 205, deg: 180 },
        { id: 'hung', fx: 716, fy: 386, scale: 0.84, expr: 'shock', tx: 515, ty: 225, deg: 210 },
        { id: 'teo', fx: 796, fy: 388, scale: 0.84, expr: 'laugh', tx: 575, ty: 225, deg: 215 },
      ],
      waiting: ['me', 'bo', 'em', 'phone', 'highlight'],
      arrows: [{ fp: 'M375,415 L455,415', tp: 'M275,235 L350,295', label: 'Minh bật dậy giơ bài', color: '#ef4444' }],
    },
    // 6: Xé bài “bão tuyết” (S7)
    {
      slideCode: 'S7', slideImg: '07_spotlight_co_don.jpg', slideHeadline: 'TUYẾT RƠI',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Hậu cần nhắc 5 bạn (Hùng, Tèo, Em gái, Mẹ, Bố) cầm sẵn giấy nháp đã xé nhỏ — CHỈ TUNG đúng câu “Xin một phút mặc niệm”.',
      desks: [
        { id: 'Bàn 1', fx: 255, fy: 476, fw: 142, tx: 195, ty: 245, tw: 108, th: 50, angle: 0, moved: false },
        { id: 'Bàn 2', fx: 745, fy: 476, fw: 142, tx: 540, ty: 245, tw: 112, th: 50, angle: 0, moved: false },
      ],
      chairs: [{ id: 'G1', fx: 325, fy: 468, tx: 249, ty: 198, moved: false }],
      props: { paperSnow: true },
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 192, fy: 400, scale: 0.78, expr: 'deadpan', prop: 'mic', tx: 125, ty: 345, deg: 135 },
        { id: 'minh', fx: 535, fy: 430, scale: 0.88, expr: 'cry', arms: 'up', anim: 'anim-shake', tx: 420, ty: 315, deg: 180 },
        { id: 'me', fx: 365, fy: 382, scale: 0.78, expr: 'deadpan', arms: 'bow', tx: 300, ty: 295, deg: 130 },
        { id: 'bo', fx: 445, fy: 378, scale: 0.78, expr: 'deadpan', arms: 'bow', tx: 345, ty: 225, deg: 165 },
        { id: 'em', fx: 635, fy: 392, scale: 0.72, expr: 'deadpan', arms: 'bow', tx: 490, ty: 225, deg: 195 },
        { id: 'hung', fx: 710, fy: 380, scale: 0.78, expr: 'laugh', arms: 'up', tx: 540, ty: 305, deg: 240 },
        { id: 'teo', fx: 808, fy: 384, scale: 0.78, expr: 'laugh', arms: 'up', tx: 615, ty: 325, deg: 250 },
      ],
      waiting: ['thay', 'phone', 'highlight'],
      arrows: [],
    },
    // 7: Vòng tròn phán xét (S8) [MOVE!]
    {
      slideCode: 'S8', slideImg: '07_spotlight_co_don.jpg', slideHeadline: 'PHÒNG KHÁCH U ÁM',
      furnitureChanged: true,
      logisticsNote: '⚡ CHUYỂN BÀN GHẾ (4 giây): Kéo Bàn 1 + Bàn 2 sát lại phía sau giữa thành BÀN ĂN GIA ĐÌNH (kèm G2, G3), chừa khoảng trống tròn lớn phía trước cho 5 người đi vòng quanh Minh.',
      desks: [
        { id: 'Bàn 1', fx: 398, fy: 452, fw: 136, tx: 320, ty: 195, tw: 100, th: 44, angle: 0, moved: true },
        { id: 'Bàn 2', fx: 534, fy: 452, fw: 136, tx: 422, ty: 195, tw: 100, th: 44, angle: 0, moved: true },
      ],
      chairs: [
        { id: 'G2', fx: 465, fy: 444, tx: 365, ty: 152, moved: true },
        { id: 'G3', fx: 600, fy: 444, tx: 470, ty: 152, moved: true },
      ],
      props: { paperScraps: true },
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.78, expr: 'deadpan', prop: 'mic', tx: 125, ty: 340, deg: 120 },
        { id: 'minh', fx: 538, fy: 442, scale: 0.80, expr: 'cry', anim: 'anim-shake', tx: 420, ty: 325, deg: 180 },
        { id: 'me', fx: 330, fy: 390, scale: 0.82, expr: 'angry', prop: 'ruler', anim: 'anim-bob', tx: 280, ty: 300, deg: 100 },
        { id: 'bo', fx: 420, fy: 376, scale: 0.82, expr: 'deadpan', glasses: 'hands', prop: 'notebook', anim: 'anim-shake-head', tx: 345, ty: 245, deg: 150 },
        { id: 'em', fx: 675, fy: 404, scale: 0.74, expr: 'smug', prop: 'paper10', tx: 510, ty: 255, deg: 215 },
        { id: 'hung', fx: 758, fy: 386, scale: 0.82, expr: 'laugh', prop: 'meme', tx: 560, ty: 320, deg: 265 },
        { id: 'teo', fx: 840, fy: 440, scale: 0.76, expr: 'laugh', rotate: -22, anim: 'anim-bob', tx: 505, ty: 385, deg: 310 },
      ],
      waiting: ['thay', 'phone', 'highlight'],
      arrows: [{ fp: 'M360,490 A180,55 0 1,0 740,490', tp: 'M310,365 A120,85 0 1,1 535,365', label: 'Đi vòng quanh Minh', color: '#ef4444' }],
    },
    // 8: Thầy xuất hiện (S9) [MOVE!]
    {
      slideCode: 'S9', slideImg: '08_binh_minh_quan_su.jpg', slideHeadline: 'HOÀNG HÔN DỊU',
      furnitureChanged: true,
      logisticsNote: '⚡ CHUYỂN BÀN GHẾ (3 giây): Gia đình & bạn rút về Khu chờ, kéo luôn Bàn 2 về gọn. Trả Bàn 1 về bên trái, đặt 2 ghế G1 + G2 cạnh nhau cho Minh & Thầy ngồi tâm sự.',
      desks: [
        { id: 'Bàn 1', fx: 320, fy: 478, fw: 168, tx: 250, ty: 245, tw: 120, th: 50, angle: 0, moved: true, book: 'open' },
        { ...DESK_PARK_B2, moved: true },
      ],
      chairs: [
        { id: 'G1', fx: 368, fy: 468, tx: 280, ty: 196, moved: true },
        { id: 'G2', fx: 448, fy: 468, tx: 345, ty: 196, moved: true },
      ],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 320, deg: 135 },
        { id: 'minh', fx: 365, fy: 392, scale: 0.86, expr: 'cry', tx: 280, ty: 225, deg: 165 },
        { id: 'thay', fx: 486, fy: 382, scale: 0.88, expr: 'warm', flip: true, prop: 'scroll', anim: 'anim-bob', tx: 355, ty: 225, deg: 215 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'phone', 'highlight'],
      arrows: [{ fp: 'M710,415 L525,405', tp: 'M710,290 L385,225', label: 'Thầy bước vào ngồi cạnh', color: '#0d9488' }],
    },
    // 9: Bí kíp ① & ② (S10)
    {
      slideCode: 'S10', slideImg: '08_binh_minh_quan_su.jpg', slideHeadline: '① ĐÓNG SÁCH • ② TỰ KIỂM TRA',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Thầy dùng chính sách giáo khoa trên Bàn 1 để đóng sập lại, đưa vài tờ đề nháp + bút chấm.',
      desks: [
        { id: 'Bàn 1', fx: 320, fy: 478, fw: 168, tx: 250, ty: 245, tw: 120, th: 50, angle: 0, moved: false, book: 'closed' },
        { ...DESK_PARK_B2 },
      ],
      chairs: [
        { id: 'G1', fx: 368, fy: 468, tx: 280, ty: 196, moved: false },
        { id: 'G2', fx: 448, fy: 468, tx: 345, ty: 196, moved: false },
      ],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 320, deg: 135 },
        { id: 'minh', fx: 375, fy: 388, scale: 0.86, expr: 'thinking', prop: 'lightbulb', anim: 'anim-bob', tx: 280, ty: 225, deg: 170 },
        { id: 'thay', fx: 515, fy: 382, scale: 0.88, expr: 'warm', arms: 'point', flip: true, prop: 'scroll', tx: 375, ty: 235, deg: 240 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'phone', 'highlight'],
      arrows: [],
    },
    // 10: Bí kíp ③: Cách ly điện thoại & Highlight đứng phạt góc (S10)
    {
      slideCode: 'S10', slideImg: '09_phong_hoc_tap_trung.jpg', slideHeadline: '③ 25:00 POMODORO',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Nhét điện thoại vào CẶP XANH, kéo khóa đẩy xuống GẦM BÀN 1 (Điện Thoại nấp phía sau/gầm bàn gõ cộc cộc). Highlight đứng phạt úp mặt ở GÓC TƯỜNG PHẢI.',
      desks: [
        { id: 'Bàn 1', fx: 300, fy: 478, fw: 168, tx: 240, ty: 245, tw: 120, th: 50, angle: 0, moved: false, book: 'open', bottle: true },
        { ...DESK_PARK_B2 },
      ],
      chairs: [{ id: 'G1', fx: 384, fy: 468, tx: 300, ty: 196, moved: false }],
      props: { backpackUnderDesk: true, punishCorner: true },
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 320, deg: 135 },
        { id: 'minh', fx: 382, fy: 388, scale: 0.86, expr: 'determined', tx: 300, ty: 225, deg: 180 },
        { id: 'thay', fx: 605, fy: 384, scale: 0.86, expr: 'deadpan', arms: 'point', tx: 465, ty: 265, deg: 95 },
        { id: 'highlight', fx: 938, fy: 388, scale: 0.80, expr: 'cry', prop: 'highlighter', anim: 'anim-shake', tx: 760, ty: 125, deg: 0 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'phone'],
      arrows: [
        { fp: 'M655,395 L905,395', tp: 'M495,255 L735,140', label: 'Phạt Highlight góc lớp', color: '#eab308' },
        { fp: 'M455,445 L455,515', tp: 'M300,250 L300,295', label: 'Cặp dưới gầm bàn', color: '#8b5cf6' },
      ],
    },
    // 11: Bí kíp ④: Ngủ đủ (S10)
    {
      slideCode: 'S10', slideImg: '04_phong_dem_khuya.jpg', slideHeadline: '④ NGỦ ĐỦ 11:00 PM',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Highlight lùi về Khu chờ. Thầy lấy áo khoác đồng phục đắp lên vai Minh.',
      desks: [
        { id: 'Bàn 1', fx: 320, fy: 478, fw: 168, tx: 250, ty: 245, tw: 120, th: 50, angle: 0, moved: false, book: 'closed' },
        { ...DESK_PARK_B2 },
      ],
      chairs: [{ id: 'G1', fx: 404, fy: 468, tx: 310, ty: 196, moved: false }],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'warm', prop: 'mic', tx: 130, ty: 320, deg: 135 },
        { id: 'minh', fx: 404, fy: 398, scale: 0.86, expr: 'sleep', rotate: 16, anim: 'anim-nod', tx: 310, ty: 225, deg: 180 },
        { id: 'thay', fx: 530, fy: 382, scale: 0.86, expr: 'warm', flip: true, prop: 'jacket', anim: 'anim-bob', tx: 395, ty: 235, deg: 250 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'phone', 'highlight'],
      arrows: [],
    },
    // 12: Cảnh 5: Lột xác (S11) [MOVE!]
    {
      slideCode: 'S11', slideImg: '09_phong_hoc_tap_trung.jpg', slideHeadline: 'NGÀY 1 → 30 🌱',
      furnitureChanged: true,
      logisticsNote: '⚡ CHUYỂN BÀN GHẾ (2 giây): Đặt Ghế G2 ra CHÍNH GIỮA sân khấu, đặt CẶP XANH dựng đứng lên mặt ghế làm “học sinh”. Hùng nấp sau G2 nhấc quai cặp cho “gật đầu”.',
      desks: [
        { id: 'Bàn 1', fx: 255, fy: 478, fw: 140, tx: 195, ty: 245, tw: 102, th: 46, angle: 0, moved: true, book: 'closed' },
        { ...DESK_PARK_B2 },
      ],
      chairs: [{ id: 'G2', fx: 595, fy: 474, tx: 465, ty: 295, moved: true, hasBackpack: true }],
      props: { backpackUnderDesk: true },
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 190, fy: 400, scale: 0.78, expr: 'warm', prop: 'mic', tx: 125, ty: 345, deg: 125 },
        { id: 'minh', fx: 455, fy: 382, scale: 0.88, expr: 'determined', arms: 'point', prop: 'chalk', anim: 'anim-bob', tx: 365, ty: 220, deg: 145 },
        { id: 'hung', fx: 646, fy: 386, scale: 0.80, expr: 'smug', flip: true, tx: 465, ty: 250, deg: 180 },
        { id: 'thay', fx: 845, fy: 384, scale: 0.84, expr: 'warm', prop: 'thumbsup', flip: true, tx: 645, ty: 245, deg: 255 },
      ],
      waiting: ['me', 'bo', 'em', 'teo', 'phone', 'highlight'],
      arrows: [],
    },
    // 13: Cảnh 6: Điểm 9.0 (S12) [MOVE!]
    {
      slideCode: 'S12', slideImg: '10_san_khau_vinh_quang.jpg', slideHeadline: '9.0 🎆',
      furnitureChanged: true,
      logisticsNote: '⚡ CHUYỂN BÀN GHẾ (2 giây): Hùng cất Ghế G2 về Khu chờ để trả bục giảng rộng rãi cho cảnh vinh quang. Thầy cầm tờ giấy vở “9.0” trao bằng 2 tay.',
      desks: [
        { id: 'Bàn 1', fx: 255, fy: 478, fw: 140, tx: 195, ty: 245, tw: 102, th: 46, angle: 0, moved: false },
        { ...DESK_PARK_B2 },
      ],
      chairs: [],
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 196, fy: 400, scale: 0.80, expr: 'laugh', prop: 'mic', tx: 130, ty: 325, deg: 135 },
        { id: 'thay', fx: 495, fy: 386, scale: 0.88, expr: 'warm', arms: 'bow', rotate: 10, tx: 390, ty: 270, deg: 95 },
        { id: 'minh', fx: 675, fy: 380, scale: 0.94, expr: 'wink', prop: 'paper9', anim: 'anim-bob', tx: 525, ty: 270, deg: 195 },
      ],
      waiting: ['me', 'bo', 'em', 'hung', 'teo', 'phone', 'highlight'],
      arrows: [{ fp: 'M540,400 L635,400', tp: 'M420,270 L495,270', label: 'Trao bài 9.0', color: '#10b981' }],
    },
    // 14: Cảnh 6: Đảo vai 180° (S12)
    {
      slideCode: 'S12', slideImg: '10_san_khau_vinh_quang.jpg', slideHeadline: '9.0 🎆',
      furnitureChanged: false,
      logisticsNote: 'Giữ nguyên bàn ghế. Hậu cần để sẵn 1 viên phấn trắng trên rãnh bảng để Bố dán tờ “9.0” lên góc bảng xanh trống BÊN PHẢI và vẽ khung tranh!',
      desks: [
        { id: 'Bàn 1', fx: 255, fy: 478, fw: 140, tx: 195, ty: 245, tw: 102, th: 46, angle: 0, moved: false },
        { ...DESK_PARK_B2 },
      ],
      chairs: [],
      props: { chalkFrame9: true, backpackUnderDesk: true },
      actors: [
        { id: 'tech', fx: 122, fy: 392, scale: 0.72, expr: 'warm', prop: 'laptop', tx: 100, ty: 150, deg: 150 },
        { id: 'mc', fx: 192, fy: 400, scale: 0.78, expr: 'laugh', prop: 'mic', tx: 125, ty: 345, deg: 120 },
        { id: 'teo', fx: 345, fy: 444, scale: 0.76, expr: 'cry', arms: 'pray', anim: 'anim-bob', tx: 300, ty: 345, deg: 60 },
        { id: 'hung', fx: 432, fy: 386, scale: 0.80, expr: 'warm', prop: 'notebook', tx: 345, ty: 265, deg: 95 },
        { id: 'me', fx: 515, fy: 384, scale: 0.84, expr: 'cry', blush: true, prop: 'handflower', anim: 'anim-bob', tx: 405, ty: 260, deg: 90 },
        { id: 'minh', fx: 605, fy: 380, scale: 0.90, expr: 'smug', prop: 'paper9', tx: 475, ty: 270, deg: 180 },
        { id: 'em', fx: 698, fy: 402, scale: 0.74, expr: 'warm', prop: 'paper10', flip: true, tx: 540, ty: 295, deg: 265 },
        { id: 'bo', fx: 845, fy: 368, scale: 0.82, expr: 'warm', prop: 'thumbsup', anim: 'anim-bob', tx: 600, ty: 138, deg: 0 },
      ],
      waiting: ['thay', 'phone', 'highlight'],
      arrows: [{ fp: 'M765,392 L830,360', tp: 'M535,230 L595,155', label: 'Bố đóng khung 9.0 lên bảng', color: '#fbbf24' }],
    },
    // 15: Kết & Cúi chào (S13) [MOVE!]
    {
      slideCode: 'S13', slideImg: '10_san_khau_vinh_quang.jpg', slideHeadline: 'ĐÚNG CÁCH × ĐỦ LƯỢNG',
      furnitureChanged: true,
      logisticsNote: '⚡ CHUYỂN BÀN GHẾ (2 giây): Đẩy sát Bàn 1 về mép trái cạnh Bàn GV để cả 11 người xếp hàng ngang rộng rãi. Đặt cặp xanh giữa mũi hàng cho gag cuối Điện Thoại ló tay! Cuối cùng cả nhóm nhặt sạch giấy nháp.',
      desks: [
        { id: 'Bàn 1', fx: 165, fy: 482, fw: 112, tx: 105, ty: 230, tw: 70, th: 42, angle: 90, moved: true },
        { ...DESK_PARK_B2 },
      ],
      chairs: [],
      props: { backpackFront: true, chalkFrame9: true, paperScraps: true },
      actors: [
        { id: 'phone', fx: 222, fy: 394, scale: 0.70, expr: 'repent', arms: 'bow', tx: 160, ty: 270, deg: 180 },
        { id: 'tech', fx: 296, fy: 396, scale: 0.70, expr: 'warm', prop: 'laptop', tx: 220, ty: 270, deg: 180 },
        { id: 'mc', fx: 372, fy: 392, scale: 0.74, expr: 'wink', prop: 'mic', tx: 280, ty: 270, deg: 180 },
        { id: 'me', fx: 448, fy: 392, scale: 0.74, expr: 'warm', arms: 'bow', tx: 340, ty: 270, deg: 180 },
        { id: 'bo', fx: 522, fy: 390, scale: 0.74, expr: 'warm', prop: 'thumbsup', tx: 400, ty: 270, deg: 180 },
        { id: 'minh', fx: 604, fy: 382, scale: 0.82, expr: 'warm', prop: 'paper9', anim: 'anim-bob', tx: 460, ty: 270, deg: 180 },
        { id: 'thay', fx: 690, fy: 382, scale: 0.82, expr: 'warm', prop: 'scroll', anim: 'anim-bob', tx: 520, ty: 270, deg: 180 },
        { id: 'em', fx: 766, fy: 402, scale: 0.68, expr: 'warm', prop: 'paper10', tx: 580, ty: 270, deg: 180 },
        { id: 'hung', fx: 838, fy: 392, scale: 0.74, expr: 'laugh', tx: 640, ty: 270, deg: 180 },
        { id: 'teo', fx: 912, fy: 396, scale: 0.72, expr: 'laugh', tx: 700, ty: 270, deg: 180 },
        { id: 'highlight', fx: 988, fy: 392, scale: 0.72, expr: 'repent', prop: 'highlighter', tx: 760, ty: 270, deg: 180 },
      ],
      waiting: [],
      arrows: [],
    },
  ];

  // ---- 1. FRONT AUDIENCE VIEW (Góc nhìn từ dưới lớp thật) ----
  function renderClassroomFront(sceneIndex, state = {}) {
    const plan = STAGE_PLANS[sceneIndex] || STAGE_PLANS[0];
    const sr = state.selectedRole || null;
    const sl = state.showLabels !== false;
    const sa = state.showArrows !== false;

    const furniture = [
      ...plan.desks.map((d) => drawFrontDesk(d, sl)),
      ...plan.chairs.map((ch) => drawFrontChair(ch, sl)),
    ].join('');

    const actors = plan.actors
      .map((a) => renderChar(a.id, {
        x: a.fx, y: a.fy, scale: a.scale, flip: a.flip,
        expr: a.expr, prop: a.prop, arms: a.arms, rotate: a.rotate,
        glasses: a.glasses, anim: a.anim, sweat: a.sweat, blush: a.blush,
        selectedRole: sr, showLabels: sl,
      }))
      .join('');

    const arrowsSvg = sa && plan.arrows.length
      ? plan.arrows.map((ar) => ar.fp ? `
          <g>
            <path d="${ar.fp}" fill="none" stroke="${ar.color}" stroke-width="4" stroke-dasharray="10 7" marker-end="url(#arrF_${sceneIndex})"/>
          </g>` : '').join('')
      : '';

    const waitingChips = plan.waiting.length
      ? plan.waiting.map((wid, k) => {
          const ch = CHAR_MAP[wid];
          const cy = 228 + k * 24;
          const isHi = sr === wid;
          return `<g transform="translate(1152,${cy})">
            <rect x="0" y="0" width="110" height="20" rx="10" fill="${isHi ? '#fbbf24' : '#0f172a'}" fill-opacity="0.88" stroke="${ch.color}" stroke-width="1.8"/>
            <text x="55" y="14" text-anchor="middle" font-size="10.5" font-weight="800" fill="${isHi ? '#0f172a' : '#f8fafc'}">${esc(ch.short)}</text>
          </g>`;
        }).join('')
      : `<text x="1207" y="246" text-anchor="middle" font-size="11" fill="#94a3b8">(Tất cả đã lên)</text>`;

    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id="projClip_${sceneIndex}"><rect x="308" y="96" width="448" height="190" rx="4"/></clipPath>
        <marker id="arrF_${sceneIndex}" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
          <polygon points="0 0, 9 3.5, 0 7" fill="#fbbf24"/>
        </marker>
      </defs>

      <!-- Classroom shell: ceiling + walls + floor -->
      <rect width="1280" height="720" fill="#fef7e6"/>
      <polygon points="0,0 1280,0 1125,84 155,84" fill="#f3ead3"/>
      <rect x="155" y="84" width="970" height="360" fill="#fdf6e7"/>
      <!-- Left wall (sunlit windows) -->
      <polygon points="0,0 155,84 155,444 0,620" fill="#eadbc2"/>
      <polygon points="18,125 128,162 128,365 18,408" fill="#bae6fd" stroke="#78350f" stroke-width="6"/>
      <line x1="73" y1="143" x2="73" y2="386" stroke="#78350f" stroke-width="4"/>
      <line x1="18" y1="265" x2="128" y2="265" stroke="#78350f" stroke-width="4"/>
      <!-- Right wall (classroom door / waiting zone) -->
      <polygon points="1280,0 1125,84 1125,444 1280,620" fill="#e5d5bc"/>
      <polygon points="1146,162 1262,126 1262,482 1146,440" fill="#b45309" stroke="#78350f" stroke-width="5"/>
      <rect x="1138" y="192" width="136" height="28" rx="6" fill="#0f172a" fill-opacity="0.82"/>
      <text x="1206" y="210" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fde68a">KHU CHỜ DIỄN</text>
      ${waitingChips}
      ${plan.props && plan.props.punishCorner ? `
        <g transform="translate(940,126)">
          <rect x="-56" y="0" width="112" height="28" rx="6" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
          <text x="0" y="19" text-anchor="middle" font-size="12" font-weight="900" fill="#854d0e">GÓC PHẠT</text>
        </g>` : ''}

      <!-- Ceiling fans & lights -->
      <g fill="#cbd5e1" stroke="#64748b" stroke-width="2">
        <line x1="420" y1="0" x2="420" y2="34"/>
        <ellipse cx="420" cy="36" rx="54" ry="7"/>
        <line x1="860" y1="0" x2="860" y2="34"/>
        <ellipse cx="860" cy="36" rx="54" ry="7"/>
      </g>
      <rect x="260" y="54" width="210" height="8" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="810" y="54" width="210" height="8" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>

      <!-- Wood wainscoting -->
      <rect x="155" y="340" width="970" height="104" fill="#c99b63" stroke="#92400e" stroke-width="2"/>

      <!-- Green chalkboard (back wall) -->
      <rect x="292" y="92" width="736" height="206" rx="4" fill="#1b5e43" stroke="#78350f" stroke-width="8"/>
      <rect x="284" y="294" width="752" height="12" rx="3" fill="#92400e" stroke="#451a03" stroke-width="2"/>
      <!-- Chalk sticks on tray -->
      <rect x="820" y="290" width="26" height="5" rx="2" fill="#fff"/>
      <rect x="854" y="290" width="18" height="5" rx="2" fill="#fde047"/>

      <!-- Pull-down Projector Screen displaying the REAL slide (left-center of board) -->
      <rect x="298" y="84" width="468" height="12" rx="4" fill="#334155"/>
      <rect x="304" y="94" width="456" height="194" rx="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="3"/>
      <g clip-path="url(#projClip_${sceneIndex})">
        <image href="frames/${plan.slideImg}" x="308" y="96" width="448" height="190" preserveAspectRatio="xMidYMid slice"/>
        <rect x="308" y="232" width="448" height="54" fill="#0f172a" fill-opacity="0.72"/>
      </g>
      <rect x="316" y="104" width="52" height="24" rx="12" fill="#f59e0b" stroke="#0f172a" stroke-width="1.8"/>
      <text x="342" y="121" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">${esc(plan.slideCode)}</text>
      <text x="532" y="266" text-anchor="middle" font-size="22" font-weight="900" fill="#fef08a">${esc(plan.slideHeadline)}</text>

      <!-- Bare right portion of chalkboard: optional chalk frame around 9.0 -->
      ${plan.props && plan.props.chalkFrame9 ? `
        <g transform="translate(835,122)">
          <rect x="0" y="0" width="128" height="140" rx="4" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="10 6"/>
          <rect x="26" y="24" width="76" height="92" rx="3" fill="#fefce8" stroke="#1e1b2e" stroke-width="2.4"/>
          <text x="64" y="80" text-anchor="middle" font-size="30" font-weight="900" fill="#059669">9.0</text>
          <text x="64" y="156" text-anchor="middle" font-size="11" font-weight="800" fill="#fef08a">Khung phấn Bố vẽ</text>
        </g>` : `
        <text x="896" y="192" text-anchor="middle" font-size="15" font-weight="700" fill="#a7f3d0" opacity="0.55">BẢNG XANH</text>
        <text x="896" y="214" text-anchor="middle" font-size="12" fill="#a7f3d0" opacity="0.45">(phần trống)</text>`}

      <!-- Tiled floor & raised wooden podium -->
      <polygon points="155,444 1125,444 1280,620 0,620" fill="#e7dec8"/>
      <line x1="0" y1="530" x2="1280" y2="530" stroke="#cbbba0" stroke-width="1.5"/>
      <line x1="250" y1="444" x2="150" y2="620" stroke="#cbbba0" stroke-width="1.5"/>
      <line x1="640" y1="444" x2="640" y2="620" stroke="#cbbba0" stroke-width="1.5"/>
      <line x1="1030" y1="444" x2="1130" y2="620" stroke="#cbbba0" stroke-width="1.5"/>

      <!-- Podium edge -->
      <rect x="200" y="438" width="880" height="18" rx="3" fill="#b45309" stroke="#78350f" stroke-width="2"/>
      ${sl ? `
        <text x="275" y="452" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fef3c7">TRÁI · MC / BÀN 1</text>
        <text x="640" y="452" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fef3c7">GIỮA · SÂN KHẤU CHÍNH</text>
        <text x="1005" y="452" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fef3c7">PHẢI · LỐI RA VÀO</text>` : ''}

      <!-- Teacher's desk (far left) for Kỹ thuật + laptop -->
      <g transform="translate(36,466)">
        <rect x="0" y="0" width="166" height="62" rx="4" fill="#92400e" stroke="#1e1b2e" stroke-width="3"/>
        <rect x="4" y="3" width="158" height="10" rx="2" fill="#d97706"/>
        <polygon points="48,-22 114,-22 122,2 40,2" fill="#cbd5e1" stroke="#1e1b2e" stroke-width="2.2"/>
        <rect x="54" y="-18" width="54" height="14" rx="2" fill="#0ea5e9"/>
        ${sl ? `<text x="83" y="39" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fde68a">BÀN GV (Laptop)</text>` : ''}
      </g>

      <!-- Paper snow / scraps props -->
      ${plan.props && plan.props.paperSnow ? Array.from({ length: 18 }, (_, k) => {
        const sx = 290 + (k * 43) % 580;
        const sy = 240 + (k * 67) % 240;
        return `<rect x="${sx}" y="${sy}" width="14" height="10" rx="1" fill="#fff" stroke="#94a3b8" class="anim-float" transform="rotate(${k * 29} ${sx} ${sy})"/>`;
      }).join('') : ''}
      ${plan.props && plan.props.paperScraps ? `
        <g opacity="0.9">
          <rect x="470" y="546" width="16" height="10" fill="#fff" stroke="#64748b" transform="rotate(-14 478 551)"/>
          <rect x="515" y="556" width="14" height="9" fill="#fff1f2" stroke="#64748b" transform="rotate(20 522 560)"/>
          <rect x="585" y="548" width="15" height="9" fill="#fff" stroke="#64748b" transform="rotate(-8 592 552)"/>
          <rect x="655" y="554" width="16" height="10" fill="#fefce8" stroke="#64748b" transform="rotate(12 663 559)"/>
        </g>` : ''}

      <!-- Movable furniture & on-stage actors -->
      ${arrowsSvg}
      ${actors}
      ${furniture}
      ${plan.props && plan.props.backpackUnderDesk ? drawBackpack(448, 526, 0.78, { handOut: true, shake: true }) : ''}
      ${plan.props && plan.props.backpackFront ? drawBackpack(604, 540, 0.80, { handOut: true, shake: true }) : ''}

      <!-- Bottom Audience Silhouette (Cả lớp ngồi xem) -->
      <rect x="0" y="592" width="1280" height="128" fill="#0f172a" fill-opacity="0.34"/>
      ${[140, 320, 500, 780, 960, 1140].map((ax) => `
        <g fill="#1e293b" opacity="0.72">
          <circle cx="${ax}" cy="602" r="20"/>
          <path d="M${ax - 36},644 Q${ax},610 ${ax + 36},644 Z"/>
        </g>`).join('')}
      ${sl ? `<text x="640" y="610" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fde68a" opacity="0.88">▲ KHÁN GIẢ (HÀNG GHẾ ĐẦU CỦA LỚP) ▲</text>` : ''}
    </svg>`;
  }

  // ---- 2. TOP-DOWN 2D FLOOR PLAN (Sơ đồ mặt bằng nhìn từ trên xuống) ----
  function renderClassroomTopDown(sceneIndex, state = {}) {
    const plan = STAGE_PLANS[sceneIndex] || STAGE_PLANS[0];
    const sr = state.selectedRole || null;
    const sl = state.showLabels !== false;
    const sa = state.showArrows !== false;

    const desksSvg = plan.desks.map((d) => {
      const col = d.moved ? '#f59e0b' : '#b45309';
      const rot = d.angle ? `rotate(${d.angle} ${d.tx + d.tw / 2} ${d.ty + d.th / 2})` : '';
      return `<g transform="${rot}">
        ${d.moved ? `<rect x="${d.tx - 5}" y="${d.ty - 5}" width="${d.tw + 10}" height="${d.th + 10}" rx="8" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="7 5" class="anim-pulse"/>` : ''}
        <rect x="${d.tx}" y="${d.ty}" width="${d.tw}" height="${d.th}" rx="5" fill="#d97706" stroke="${col}" stroke-width="3"/>
        <text x="${d.tx + d.tw / 2}" y="${d.ty + d.th / 2 + 5}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">${esc(d.id)}</text>
        ${d.moved ? `<text x="${d.tx + d.tw / 2}" y="${d.ty - 9}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fde047">⚡ XẾP MỚI</text>` : ''}
      </g>`;
    }).join('');

    const chairsSvg = plan.chairs.map((ch) => `
      <g transform="translate(${ch.tx},${ch.ty})">
        <rect x="-15" y="-14" width="30" height="28" rx="5" fill="${ch.moved ? '#f59e0b' : '#92400e'}" stroke="#fde68a" stroke-width="2"/>
        <text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">${esc(ch.id)}</text>
        ${ch.hasBackpack ? `<circle cx="0" cy="-22" r="9" fill="#2563eb" stroke="#fff" stroke-width="1.8"/><text x="0" y="-19" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">CẶP</text>` : ''}
      </g>`).join('');

    const arrowsSvg = sa && plan.arrows.length
      ? plan.arrows.map((ar) => ar.tp ? `
          <path d="${ar.tp}" fill="none" stroke="${ar.color}" stroke-width="3.5" stroke-dasharray="8 6" marker-end="url(#arrT_${sceneIndex})"/>` : '').join('')
      : '';

    const tokensSvg = plan.actors.map((a) => {
      const ch = CHAR_MAP[a.id];
      const isHi = sr === a.id;
      const isDim = sr && sr !== a.id;
      const rad = (a.deg - 90) * (Math.PI / 180);
      const px = Math.cos(rad) * 26;
      const py = Math.sin(rad) * 26;
      return `<g transform="translate(${a.tx},${a.ty})" class="char-node ${isDim ? 'char-dim' : ''}">
        ${isHi ? `<circle cx="0" cy="0" r="30" fill="none" stroke="#fbbf24" stroke-width="4.5" class="anim-pulse"/>` : ''}
        <!-- Facing pointer -->
        <polygon points="${px},${py} ${Math.cos(rad + 0.55) * 14},${Math.sin(rad + 0.55) * 14} ${Math.cos(rad - 0.55) * 14},${Math.sin(rad - 0.55) * 14}" fill="#fde047" stroke="#0f172a" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="20" fill="${ch.color}" stroke="#0f172a" stroke-width="2.6"/>
        <text x="0" y="4" text-anchor="middle" font-size="9.5" font-weight="900" fill="#0f172a">${esc(ch.short.slice(0, 4).toUpperCase())}</text>
        ${sl ? `<rect x="-32" y="21" width="64" height="16" rx="8" fill="#0f172a" fill-opacity="0.9"/><text x="0" y="33" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">${esc(ch.short)}</text>` : ''}
      </g>`;
    }).join('');

    const waitingHtml = plan.waiting.map((wid, i) => {
      const ch = CHAR_MAP[wid];
      const isHi = sr === wid;
      return `<g transform="translate(794,${132 + i * 28})">
        <rect x="-54" y="-11" width="108" height="22" rx="11" fill="${isHi ? '#fbbf24' : '#1e293b'}" stroke="${ch.color}" stroke-width="1.8"/>
        <text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="800" fill="${isHi ? '#0f172a' : '#f8fafc'}">${esc(ch.short)}</text>
      </g>`;
    }).join('');

    return `<svg viewBox="0 0 900 620" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <marker id="arrT_${sceneIndex}" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
          <polygon points="0 0, 9 3.5, 0 7" fill="#fbbf24"/>
        </marker>
      </defs>
      <!-- Outer classroom blueprint -->
      <rect width="900" height="620" fill="#0f172a"/>
      <rect x="28" y="22" width="844" height="574" rx="10" fill="#1e293b" stroke="#475569" stroke-width="4"/>

      <!-- Left windows -->
      <rect x="22" y="130" width="12" height="110" fill="#38bdf8"/>
      <rect x="22" y="290" width="12" height="110" fill="#38bdf8"/>
      <text x="48" y="268" font-size="11" font-weight="800" fill="#7dd3fc" transform="rotate(-90 48 268)" text-anchor="middle">CỬA SỔ (TRÁI)</text>

      <!-- Top wall: Chalkboard + Projector Screen -->
      <rect x="190" y="24" width="480" height="22" rx="4" fill="#15803d" stroke="#fde68a" stroke-width="2"/>
      <text x="580" y="39" text-anchor="middle" font-size="11" font-weight="800" fill="#dcfce7">BẢNG XANH</text>
      <rect x="200" y="42" width="290" height="18" rx="3" fill="#0ea5e9" stroke="#e2e8f0" stroke-width="1.8"/>
      <text x="345" y="55" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0f172a">MÀN CHIẾU (${esc(plan.slideCode)} · ${esc(plan.slideHeadline)})</text>

      <!-- Raised podium area -->
      <rect x="64" y="72" width="664" height="148" rx="8" fill="#334155" fill-opacity="0.55" stroke="#64748b" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="396" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#94a3b8">BỤC GIẢNG</text>

      <!-- Teacher's desk (top-left) -->
      <rect x="52" y="92" width="96" height="44" rx="5" fill="#92400e" stroke="#fde68a" stroke-width="2"/>
      <text x="100" y="118" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fef3c7">BÀN GV</text>

      <!-- Main acting zone -->
      <rect x="64" y="220" width="664" height="222" rx="8" fill="#162244" fill-opacity="0.6" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="6 5"/>
      <text x="180" y="432" font-size="10.5" font-weight="800" fill="#7dd3fc">KHOẢNG TRỐNG DIỄN TRƯỚC BÀN ĐẦU</text>

      <!-- Waiting zone / classroom door (right side) -->
      <rect x="734" y="86" width="122" height="356" rx="8" fill="#0b1120" fill-opacity="0.72" stroke="#f59e0b" stroke-width="2"/>
      <text x="795" y="106" text-anchor="middle" font-size="11" font-weight="900" fill="#fde68a">KHU CHỜ DIỄN</text>
      ${waitingHtml}
      ${plan.props && plan.props.punishCorner ? `<rect x="688" y="64" width="112" height="24" rx="6" fill="#fef08a"/><text x="744" y="80" text-anchor="middle" font-size="10" font-weight="900" fill="#854d0e">GÓC PHẠT</text>` : ''}

      <!-- Audience desks at bottom -->
      <rect x="64" y="458" width="792" height="122" rx="8" fill="#0f172a" fill-opacity="0.65" stroke="#475569" stroke-width="1.8"/>
      <text x="460" y="479" text-anchor="middle" font-size="12" font-weight="900" fill="#fde68a">KHÁN GIẢ — CẢ LỚP NGỒI XEM (HƯỚNG LÊN BẢNG ▲)</text>
      ${[100, 290, 480, 670].map((bx) => `
        <rect x="${bx}" y="494" width="142" height="30" rx="4" fill="#334155" stroke="#64748b"/>
        <rect x="${bx}" y="538" width="142" height="30" rx="4" fill="#334155" stroke="#64748b"/>`).join('')}

      <!-- Dynamic furniture, movement arrows & actor tokens -->
      ${desksSvg}
      ${chairsSvg}
      ${plan.props && plan.props.backpackFront ? `<circle cx="460" cy="340" r="11" fill="#2563eb" stroke="#fde047" stroke-width="2"/><text x="460" y="344" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">CẶP</text>` : ''}
      ${arrowsSvg}
      ${tokensSvg}

      <!-- Legend -->
      <g transform="translate(46,592)">
        <text x="0" y="0" font-size="10" font-weight="700" fill="#cbd5e1">Chú giải:  ● Vòng màu = diễn viên (mũi tên vàng = hướng mặt)   |   Viền vàng nét đứt = ⚡ Hậu cần cần di chuyển</text>
      </g>
    </svg>`;
  }

  const api = {
    CHARACTERS,
    CHAR_MAP,
    STAGE_PLANS,
    renderChar,
    renderPortrait,
    renderClassroomFront,
    renderClassroomTopDown,
  };
  root.CAST_SVG = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
