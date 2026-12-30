// 视频流元数据：seed → 作者/文案/话题/点赞数（确定性）。
// 从 SvgScenes.jsx 拆出：App 首屏需要 genVideoMeta/userSeeds，
 // 若仍从 SvgScenes.jsx 导入会把整个 SVG 场景渲染器拖进首屏包。
import { rng, pickTopic } from './topicSeeds.js';

const USERNAMES = ['禾集好物', '田间小妹', '家居阿宅', '果园老李', '美食达人', '生活小匠', '产地直供', '厨房小能手', '家纺小妹', '果园小哥'];
const CAPTIONS = [
  '这画面我反复看了三遍…',
  '离谱但很上头，评论区见',
  '谁懂啊，这也太治愈了',
  '每天一个沙雕日常，建议申遗',
  '救命，笑出了猪叫',
  '刷到就是缘分，双击了',
  '建议做成表情包，收藏了',
  '这不比刷剧有意思？',
  '产地直供同款快乐，链接放下面',
  '看完立刻下单了一个同款',
];
const LIKES = ['12,834', '8,642', '5,213', '3,427', '2,138', '1,856', '9,621', '8,231', '6,543', '4,321'];


// 指定作者名的确定性视频 seed 序列（关注流用）：扩大 n 时前面的 seed 保持不变
export function userSeeds(name, n = 3) {
  const s = String(name || '');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return Array.from({ length: n }, (_, i) => 7001 + (h % 400) * 10 + i);
}

export function genVideoMeta(seed, author) {
  const r = rng(seed + 5000);
  const t = pickTopic(seed);
  return {
    u: author || USERNAMES[Math.floor(r() * USERNAMES.length)],
    d: t.title + '｜' + CAPTIONS[Math.floor(r() * CAPTIONS.length)],
    topic: '#' + t.title,
    likes: LIKES[Math.floor(r() * LIKES.length)],
    title: t.title,
  };
}
