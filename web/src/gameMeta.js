// 街机游戏元数据：key → 名称/玩法提示。
// 从 GameArcade.jsx 拆出：广告插屏（首屏）只需要名称与提示，
 // 若从 GameArcade.jsx 导入会把整个游戏引擎拖进首屏包。
export const GAMES = {
  snake: { name: '贪吃蛇', hint: '电脑：方向键或 WASD 控制方向，手机：滑动棋盘或使用虚拟按键' },
  pac: { name: '吃豆人', hint: '电脑：方向键或 WASD 移动，手机：使用虚拟方向键' },
  tetris: { name: '俄罗斯方块', hint: '电脑：左右移动，上旋转，按住下键加速，空格直落；手机：按住下落键加速' },
  match: { name: '消消乐', hint: '电脑：方向键选择，回车确认，手机：点击两个相邻方块交换' },
};
