// Generated original text + vector directives. No MP4, audio, bitmap or external runtime asset.
export const knowledgeData = [
 {
  "id": "stem-001",
  "title": "二分查找：每次少看一半",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "Python 官方文档：bisect（数组二分算法）",
   "url": "https://docs.python.org/3/library/bisect.html"
  },
  "beats": [
   {
    "label": "猜数字",
    "text": "在1到128里猜一个数，怎样最快缩小范围？",
    "visual": "grid",
    "value": [
     "1",
     "128"
    ]
   },
   {
    "label": "第一次",
    "text": "先问是否大于64，立即排掉半边。",
    "visual": "compare",
    "value": [
     "1–64",
     "65–128"
    ]
   },
   {
    "label": "再减半",
    "text": "剩64个候选，再问一半，变成32。",
    "visual": "grid",
    "value": [
     "64",
     "32"
    ]
   },
   {
    "label": "七次分割",
    "text": "128 到 64 到 32 到 16 到 8 到 4 到 2 到 1。",
    "visual": "timeline",
    "value": [
     "128",
     "64",
     "32",
     "16",
     "8",
     "4",
     "2",
     "1"
    ]
   },
   {
    "label": "重要前提",
    "text": "数据必须有序，才知道哪一半可排除。",
    "visual": "diagram",
    "value": "有序序列"
   },
   {
    "label": "核心秘诀",
    "text": "不是挨个试，而是二分；规模翻倍只多一轮。",
    "visual": "number",
    "value": "7次"
   }
  ]
 },
 {
  "id": "stem-002",
  "title": "栈：为什么撤销要倒着来",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "Python 官方教程：数据结构",
   "url": "https://docs.python.org/3/tutorial/datastructures.html"
  },
  "beats": [
   {
    "label": "最近的动作",
    "text": "写字、插图、改颜色，按一次撤销该删哪一步？",
    "visual": "flow",
    "value": [
     "写字",
     "插图",
     "改色"
    ]
   },
   {
    "label": "叠盘子",
    "text": "把动作看成盘子，最新动作叠最上面。",
    "visual": "diagram",
    "value": [
     "A",
     "B",
     "C"
    ]
   },
   {
    "label": "压入",
    "text": "依次加入A、B、C，C位于栈顶。",
    "visual": "grid",
    "value": [
     "A",
     "B",
     "C"
    ]
   },
   {
    "label": "弹出",
    "text": "撤销先拿走C，再是B，再是A。",
    "visual": "timeline",
    "value": [
     "C",
     "B",
     "A"
    ]
   },
   {
    "label": "与队列不同",
    "text": "队列先来先走；栈则后进先出。",
    "visual": "compare",
    "value": [
     "FIFO",
     "LIFO"
    ]
   },
   {
    "label": "应用",
    "text": "撤销历史、括号匹配，都适合用栈表达。",
    "visual": "flow",
    "value": "LIFO"
   }
  ]
 },
 {
  "id": "stem-003",
  "title": "队列：先来先服务的计算机",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "Python 官方教程：数据结构",
   "url": "https://docs.python.org/3/tutorial/datastructures.html"
  },
  "beats": [
   {
    "label": "三个任务",
    "text": "打印机收到A、B、C，谁应先打印？",
    "visual": "grid",
    "value": [
     "任务A",
     "任务B",
     "任务C"
    ]
   },
   {
    "label": "排队",
    "text": "新任务从队尾进入，旧任务从队头离开。",
    "visual": "flow",
    "value": [
     "队尾",
     "队头"
    ]
   },
   {
    "label": "先进先出",
    "text": "先打印A，然后B，最后C。",
    "visual": "timeline",
    "value": [
     "A",
     "B",
     "C"
    ]
   },
   {
    "label": "空队列",
    "text": "没有任务时等待，不制造不存在的数据。",
    "visual": "diagram",
    "value": "空队列"
   },
   {
    "label": "例外",
    "text": "优先级队列可能让紧急任务先走，规则不同。",
    "visual": "compare",
    "value": [
     "普通队列",
     "优先队列"
    ]
   },
   {
    "label": "核心规则",
    "text": "普通FIFO队列保留到达顺序。",
    "visual": "number",
    "value": "FIFO"
   }
  ]
 },
 {
  "id": "stem-004",
  "title": "集合：重复的元素去了哪里",
  "category": "计算机",
  "style": "blackboard",
  "source": {
   "title": "Python 官方教程：数据结构",
   "url": "https://docs.python.org/3/tutorial/datastructures.html"
  },
  "beats": [
   {
    "label": "购物清单",
    "text": "苹果、梨、苹果、橘子，一共有多少种？",
    "visual": "grid",
    "value": [
     "苹果",
     "梨",
     "苹果",
     "橘子"
    ]
   },
   {
    "label": "去重",
    "text": "集合只保留不同元素：苹果、梨、橘子。",
    "visual": "diagram",
    "value": [
     "苹果",
     "梨",
     "橘子"
    ]
   },
   {
    "label": "并集",
    "text": "把两人的采购品类全部合起来。",
    "visual": "flow",
    "value": [
     "全部品类"
    ]
   },
   {
    "label": "交集",
    "text": "标出两人都要的品类。",
    "visual": "compare",
    "value": [
     "共同品类"
    ]
   },
   {
    "label": "差集",
    "text": "只找第一人要、第二人不要的品类。",
    "visual": "grid",
    "value": [
     "仅第一人"
    ]
   },
   {
    "label": "边界",
    "text": "集合记录成员资格，不记录出现次数。",
    "visual": "number",
    "value": "种类 ≠ 次数"
   }
  ]
 },
 {
  "id": "stem-005",
  "title": "堆：如何随时找最小值",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "Python 官方文档：heapq（堆队列）",
   "url": "https://docs.python.org/3/library/heapq.html"
  },
  "beats": [
   {
    "label": "紧急任务",
    "text": "十个任务，怎么快速找到优先级最小的一个？",
    "visual": "grid",
    "value": [
     "8",
     "2",
     "5",
     "1"
    ]
   },
   {
    "label": "二叉树",
    "text": "最小堆以树状关系约束各元素。",
    "visual": "diagram",
    "value": [
     "1",
     "2",
     "5",
     "8"
    ]
   },
   {
    "label": "根节点",
    "text": "每个父节点不大于自己的子节点，根就是最小值。",
    "visual": "number",
    "value": 1
   },
   {
    "label": "加入元素",
    "text": "新成员从尾部加入，再逐步调整到合适位置。",
    "visual": "flow",
    "value": [
     "插入",
     "调整"
    ]
   },
   {
    "label": "取最小值",
    "text": "移除根后修复结构，下一最小值升到根。",
    "visual": "timeline",
    "value": [
     "移除",
     "修复"
    ]
   },
   {
    "label": "不是全排序",
    "text": "堆只保证局部顺序，不承诺所有元素依次排好。",
    "visual": "compare",
    "value": [
     "堆",
     "全排序"
    ]
   }
  ]
 },
 {
  "id": "stem-006",
  "title": "哈希摘要：文件的数字指纹",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "NIST FIPS 180-4：Secure Hash Standard",
   "url": "https://csrc.nist.gov/pubs/fips/180-4/upd1/final"
  },
  "beats": [
   {
    "label": "一封文件",
    "text": "收到两个大文件，如何先快速比较内容是否相同？",
    "visual": "compare",
    "value": [
     "文件A",
     "文件B"
    ]
   },
   {
    "label": "映射",
    "text": "哈希函数把任意长输入映射到固定长度摘要。",
    "visual": "flow",
    "value": [
     "原文",
     "SHA-256"
    ]
   },
   {
    "label": "微小变化",
    "text": "只改一个字符，也可能让摘要大幅改变。",
    "visual": "grid",
    "value": [
     "HELLO",
     "HELL0"
    ]
   },
   {
    "label": "SHA-256",
    "text": "其摘要长度固定为256位。",
    "visual": "number",
    "value": 256
   },
   {
    "label": "谨慎",
    "text": "摘要相同并非数学上绝对保证原文相同，碰撞理论上可能。",
    "visual": "diagram",
    "value": "可能碰撞"
   },
   {
    "label": "用途",
    "text": "比较完整性应结合可信摘要，不能只相信文件名。",
    "visual": "flow",
    "value": [
     "可信摘要",
     "重新计算"
    ]
   }
  ]
 },
 {
  "id": "stem-007",
  "title": "小数为何不总是精确",
  "category": "计算机",
  "style": "blackboard",
  "source": {
   "title": "Python 官方教程：浮点算术的问题与限制",
   "url": "https://docs.python.org/3/tutorial/floatingpoint.html"
  },
  "beats": [
   {
    "label": "奇怪结果",
    "text": "程序里0.1加0.2一定恰好等于0.3吗？",
    "visual": "compare",
    "value": [
     "0.1+0.2",
     "0.3"
    ]
   },
   {
    "label": "二进制",
    "text": "许多十进制小数在二进制中是无限展开。",
    "visual": "grid",
    "value": [
     "十进制",
     "二进制"
    ]
   },
   {
    "label": "有限精度",
    "text": "浮点数只能存最接近的有限表示。",
    "visual": "diagram",
    "value": [
     "有限位数",
     "舍入"
    ]
   },
   {
    "label": "误差",
    "text": "运算会带入舍入误差，所以结果可能略偏。",
    "visual": "number",
    "value": "0.30000000000000004"
   },
   {
    "label": "比较方法",
    "text": "比较测量值要设合适容差；货币可用十进制定点。",
    "visual": "flow",
    "value": [
     "容差",
     "十进制定点"
    ]
   },
   {
    "label": "本质",
    "text": "不是计算机不会加法，而是表示精度有限。",
    "visual": "compare",
    "value": "表示误差"
   }
  ]
 },
 {
  "id": "stem-008",
  "title": "无损压缩：为什么重复能省空间",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 1951：DEFLATE 无损压缩",
   "url": "https://www.rfc-editor.org/rfc/rfc1951.html"
  },
  "beats": [
   {
    "label": "四次重复",
    "text": "字符串ABABABAB，可不可以用更短的信息表示？",
    "visual": "grid",
    "value": [
     "A",
     "B",
     "A",
     "B",
     "A",
     "B",
     "A",
     "B"
    ]
   },
   {
    "label": "找模式",
    "text": "识别连续或反复出现的字节模式。",
    "visual": "diagram",
    "value": [
     "模式AB",
     "重复"
    ]
   },
   {
    "label": "编码",
    "text": "让短引用指向已经遇到的内容，而不是重复保存。",
    "visual": "flow",
    "value": [
     "编码",
     "引用"
    ]
   },
   {
    "label": "解压",
    "text": "按记录的编码还原全部原始字节。",
    "visual": "timeline",
    "value": [
     "AB 乘 4",
     "ABABABAB"
    ]
   },
   {
    "label": "边界",
    "text": "没有可利用规律时，压缩可能不省空间。",
    "visual": "compare",
    "value": [
     "结构",
     "长度"
    ]
   },
   {
    "label": "区别",
    "text": "无损压缩保持原始数据；有损压缩允许舍弃信息。",
    "visual": "diagram",
    "value": [
     "无损",
     "有损"
    ]
   }
  ]
 },
 {
  "id": "stem-009",
  "title": "TCP：网络为什么能按序交付",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 9293：传输控制协议 TCP",
   "url": "https://www.rfc-editor.org/rfc/rfc9293.html"
  },
  "beats": [
   {
    "label": "乱序包",
    "text": "一段数据拆成三个片段，第二段先到了怎么办？",
    "visual": "grid",
    "value": [
     "片段1",
     "片段3",
     "片段2"
    ]
   },
   {
    "label": "序号",
    "text": "发送的数据字节纳入序号空间。",
    "visual": "diagram",
    "value": [
     "序号",
     "字节"
    ]
   },
   {
    "label": "确认",
    "text": "接收方用确认号告诉发送方期望的后续序号。",
    "visual": "flow",
    "value": [
     "发送",
     "确认"
    ]
   },
   {
    "label": "重传",
    "text": "检测到丢失后，协议可以重传数据。",
    "visual": "timeline",
    "value": [
     "丢失",
     "重传"
    ]
   },
   {
    "label": "重组",
    "text": "接收端按序向上层提供字节流。",
    "visual": "flow",
    "value": [
     "1",
     "2",
     "3"
    ]
   },
   {
    "label": "边界",
    "text": "TCP不保留应用消息的分界，消息格式需应用自行约定。",
    "visual": "compare",
    "value": "字节流"
   }
  ]
 },
 {
  "id": "stem-010",
  "title": "DNS：域名如何找到服务器",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 1034：域名系统概念与设施",
   "url": "https://www.rfc-editor.org/rfc/rfc1034.html"
  },
  "beats": [
   {
    "label": "只有名字",
    "text": "浏览器知道的是一个域名，服务器却需要可达地址。",
    "visual": "diagram",
    "value": "域名"
   },
   {
    "label": "分层",
    "text": "域名命名空间像一棵树，由不同服务器负责不同区域。",
    "visual": "grid",
    "value": [
     "根",
     "区域",
     "名称"
    ]
   },
   {
    "label": "先查缓存",
    "text": "解析器先寻找仍有效的缓存记录。",
    "visual": "flow",
    "value": [
     "缓存",
     "记录"
    ]
   },
   {
    "label": "查权威",
    "text": "必要时沿命名层级获得回答。",
    "visual": "timeline",
    "value": [
     "解析器",
     "权威"
    ]
   },
   {
    "label": "得到记录",
    "text": "例如A或AAAA记录给出IPv4或IPv6地址。",
    "visual": "diagram",
    "value": [
     "A",
     "AAAA"
    ]
   },
   {
    "label": "并非唯一",
    "text": "一个域名可能对应多个地址；DNS回答也能随时间变化。",
    "visual": "compare",
    "value": [
     "地址1",
     "地址2"
    ]
   }
  ]
 },
 {
  "id": "stem-011",
  "title": "TLS：加密连接先验证谁",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "IETF RFC 8446：TLS 1.3",
   "url": "https://www.rfc-editor.org/rfc/rfc8446.html"
  },
  "beats": [
   {
    "label": "陌生服务端",
    "text": "聊天内容加密了，如果对方是假服务器怎么办？",
    "visual": "compare",
    "value": [
     "真服务器",
     "假服务器"
    ]
   },
   {
    "label": "握手",
    "text": "客户端与服务端先协商安全连接参数。",
    "visual": "flow",
    "value": [
     "客户端",
     "握手",
     "服务端"
    ]
   },
   {
    "label": "身份验证",
    "text": "通常通过证书及相关签名验证服务器身份。",
    "visual": "diagram",
    "value": [
     "证书",
     "签名"
    ]
   },
   {
    "label": "共享密钥",
    "text": "双方建立会话所需的密钥，用于后续受保护通信。",
    "visual": "grid",
    "value": [
     "密钥",
     "加密"
    ]
   },
   {
    "label": "保护范围",
    "text": "加密防窃听、完整性保护防篡改；身份验证降低冒充风险。",
    "visual": "diagram",
    "value": [
     "保密",
     "完整性",
     "身份"
    ]
   },
   {
    "label": "边界",
    "text": "TLS不能保证一个业务网站的内容一定诚实可靠。",
    "visual": "compare",
    "value": "非内容担保"
   }
  ]
 },
 {
  "id": "stem-012",
  "title": "缓存：网页为何第二次加载更快",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 9111：HTTP 缓存",
   "url": "https://www.rfc-editor.org/rfc/rfc9111.html"
  },
  "beats": [
   {
    "label": "重复访问",
    "text": "同一张图打开两次，是否一定要再次下载？",
    "visual": "compare",
    "value": [
     "首次下载",
     "再次访问"
    ]
   },
   {
    "label": "保存副本",
    "text": "缓存保存可复用的HTTP响应。",
    "visual": "diagram",
    "value": [
     "资源",
     "响应副本"
    ]
   },
   {
    "label": "新鲜期",
    "text": "响应仍新鲜且规则允许时，可直接复用。",
    "visual": "timeline",
    "value": [
     "生成",
     "新鲜期",
     "过期"
    ]
   },
   {
    "label": "已过期",
    "text": "过期不总等于删除，可以向服务器重新验证。",
    "visual": "flow",
    "value": [
     "客户端",
     "验证",
     "服务器"
    ]
   },
   {
    "label": "变更处理",
    "text": "如果资源已修改，需要获得新的表示。",
    "visual": "grid",
    "value": [
     "旧版",
     "新版"
    ]
   },
   {
    "label": "代价",
    "text": "快来自减少重复请求，但业务必须允许使用对应缓存。",
    "visual": "number",
    "value": "减少请求"
   }
  ]
 },
 {
  "id": "stem-013",
  "title": "Git：提交记录不是文件副本堆",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "Pro Git 官方网站：What is Git?",
   "url": "https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F"
  },
  "beats": [
   {
    "label": "改两次代码",
    "text": "修改README后提交，再修改并提交，发生了什么？",
    "visual": "timeline",
    "value": [
     "提交1",
     "提交2"
    ]
   },
   {
    "label": "快照",
    "text": "每次提交记录受跟踪文件状态，以及父提交等信息。",
    "visual": "diagram",
    "value": [
     "状态",
     "父提交"
    ]
   },
   {
    "label": "未变化文件",
    "text": "未变化内容不必重新保存成独立重复对象。",
    "visual": "grid",
    "value": [
     "不变对象",
     "新对象"
    ]
   },
   {
    "label": "时间线",
    "text": "父提交连接前后历史。",
    "visual": "flow",
    "value": [
     "C1",
     "C2"
    ]
   },
   {
    "label": "工作区",
    "text": "尚未进入提交的编辑，不会凭空出现在提交快照。",
    "visual": "compare",
    "value": "未提交修改"
   },
   {
    "label": "记住",
    "text": "提交保存一个版本的记录；推送是传输提交及相关对象。",
    "visual": "timeline",
    "value": [
     "commit",
     "push"
    ]
   }
  ]
 },
 {
  "id": "stem-014",
  "title": "Git分支究竟是什么",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "Pro Git 官方网站：Branches in a Nutshell",
   "url": "https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell"
  },
  "beats": [
   {
    "label": "两人改代码",
    "text": "如何让不同实验从同一历史出发？",
    "visual": "flow",
    "value": [
     "实验A",
     "实验B"
    ]
   },
   {
    "label": "指针",
    "text": "分支是指向某个提交的轻量引用。",
    "visual": "diagram",
    "value": [
     "引用",
     "提交"
    ]
   },
   {
    "label": "分叉",
    "text": "两个分支可以从同一提交出发。",
    "visual": "timeline",
    "value": [
     "C0",
     "C1",
     "C2"
    ]
   },
   {
    "label": "移动",
    "text": "在某分支提交后，其引用向新提交移动。",
    "visual": "flow",
    "value": [
     "提交",
     "分支移动"
    ]
   },
   {
    "label": "合并",
    "text": "合并可把分叉的工作带入一条历史；有冲突时需处理。",
    "visual": "compare",
    "value": [
     "分叉",
     "合并"
    ]
   },
   {
    "label": "不会复制全部文件",
    "text": "理解提交图，比把分支想成两个文件夹更准确。",
    "visual": "grid",
    "value": "轻量引用"
   }
  ]
 },
 {
  "id": "stem-015",
  "title": "JSON：数据怎样跨语言交流",
  "category": "计算机",
  "style": "blackboard",
  "source": {
   "title": "IETF RFC 8259：JSON 数据交换格式",
   "url": "https://www.rfc-editor.org/rfc/rfc8259.html"
  },
  "beats": [
   {
    "label": "传给别人",
    "text": "Java程序生成一件商品，Python怎样读懂？",
    "visual": "diagram",
    "value": [
     "Java",
     "Python"
    ]
   },
   {
    "label": "对象",
    "text": "名称与价格可以写成字符串键对应值。",
    "visual": "grid",
    "value": [
     "名称",
     "价格"
    ]
   },
   {
    "label": "数组",
    "text": "多件商品可放在按序排列的数组里。",
    "visual": "flow",
    "value": [
     "商品1",
     "商品2"
    ]
   },
   {
    "label": "类型",
    "text": "JSON支持对象、数组、字符串、数字、真假、null。",
    "visual": "diagram",
    "value": [
     "对象",
     "数组",
     "字符串",
     "数字"
    ]
   },
   {
    "label": "边界",
    "text": "JSON文本没有原生日期类型，约定格式才能互通。",
    "visual": "compare",
    "value": [
     "日期字符串",
     "约定格式"
    ]
   },
   {
    "label": "核心",
    "text": "双方遵守同一个数据语法，语言不同也能交换内容。",
    "visual": "timeline",
    "value": "数据语法"
   }
  ]
 },
 {
  "id": "stem-016",
  "title": "UTF-8：一个汉字为何常用三字节",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "IETF RFC 3629：UTF-8 编码",
   "url": "https://www.rfc-editor.org/rfc/rfc3629.html"
  },
  "beats": [
   {
    "label": "一个字",
    "text": "同一个文本里，英文字母和汉字占的字节一样吗？",
    "visual": "compare",
    "value": [
     "A",
     "中"
    ]
   },
   {
    "label": "字符编号",
    "text": "Unicode为字符定义码点。",
    "visual": "grid",
    "value": [
     "字符",
     "码点"
    ]
   },
   {
    "label": "编码方式",
    "text": "UTF-8把码点转换成1到4个字节。",
    "visual": "flow",
    "value": [
     "码点",
     "字节"
    ]
   },
   {
    "label": "举例",
    "text": "A编码占1字节，常见汉字“中”占3字节。",
    "visual": "number",
    "value": [
     "A=1",
     "中=3"
    ]
   },
   {
    "label": "边界",
    "text": "并非所有汉字都占3字节；补充平面字符可以占4字节。",
    "visual": "compare",
    "value": [
     "1字节",
     "4字节"
    ]
   },
   {
    "label": "记住",
    "text": "字符的数量、码点数量和字节数量不同。",
    "visual": "diagram",
    "value": [
     "字符数",
     "字节数"
    ]
   }
  ]
 },
 {
  "id": "stem-017",
  "title": "事务：为什么转账必须一起成功",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "SQLite 官方文档：Transactions",
   "url": "https://www.sqlite.org/lang_transaction.html"
  },
  "beats": [
   {
    "label": "一笔模拟账",
    "text": "账户A扣10，账户B加10，第二步失败怎么办？",
    "visual": "flow",
    "value": [
     "A −10",
     "B +10"
    ]
   },
   {
    "label": "原子性",
    "text": "把两步放入一项事务，作为整体处理。",
    "visual": "grid",
    "value": [
     "扣款",
     "入账"
    ]
   },
   {
    "label": "提交",
    "text": "全部成功才提交，使结果可保存。",
    "visual": "timeline",
    "value": [
     "完成",
     "提交"
    ]
   },
   {
    "label": "回滚",
    "text": "失败时回滚未提交的事务改动。",
    "visual": "flow",
    "value": [
     "失败",
     "回滚"
    ]
   },
   {
    "label": "注意",
    "text": "真实系统还需要隔离、持久性和业务状态约束。",
    "visual": "diagram",
    "value": [
     "隔离",
     "持久"
    ]
   },
   {
    "label": "核心",
    "text": "多步操作不能只依赖界面显示成功，须确保原子完成。",
    "visual": "compare",
    "value": "原子性"
   }
  ]
 },
 {
  "id": "stem-018",
  "title": "数据库索引为何像书的目录",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "SQLite 官方文档：Query Planning",
   "url": "https://www.sqlite.org/queryplanner.html"
  },
  "beats": [
   {
    "label": "找一件商品",
    "text": "一万条商品记录，如何按编号快速定位？",
    "visual": "grid",
    "value": [
     "编号",
     "记录"
    ]
   },
   {
    "label": "全表扫描",
    "text": "一种做法是依次查看所有候选行。",
    "visual": "flow",
    "value": [
     "行1",
     "行2",
     "行3"
    ]
   },
   {
    "label": "索引",
    "text": "数据库可维护额外的有序查找结构。",
    "visual": "diagram",
    "value": [
     "键",
     "位置"
    ]
   },
   {
    "label": "定位",
    "text": "合适的索引允许跳过许多不相关记录。",
    "visual": "number",
    "value": [
     "索引",
     "目标"
    ]
   },
   {
    "label": "代价",
    "text": "额外结构占空间，新增与修改时还得维护。",
    "visual": "compare",
    "value": [
     "空间",
     "维护"
    ]
   },
   {
    "label": "结论",
    "text": "索引要与查询条件匹配，并非越多越好。",
    "visual": "flow",
    "value": [
     "查询条件",
     "合适索引"
    ]
   }
  ]
 },
 {
  "id": "stem-019",
  "title": "期望：一次走运不代表长期占优",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：期望与标准差",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/4-2-mean-or-expected-value-and-standard-deviation"
  },
  "beats": [
   {
    "label": "两种抽签模型",
    "text": "用抽签模拟：A有一半机会得4分，B保证2分。",
    "visual": "compare",
    "value": [
     "模型A",
     "模型B"
    ]
   },
   {
    "label": "算概率",
    "text": "模型A还存在一半得0分的可能。",
    "visual": "diagram",
    "value": [
     "0分",
     "4分"
    ]
   },
   {
    "label": "加权平均",
    "text": "把每个可能结果乘上概率，再求和。",
    "visual": "number",
    "value": [
     "值",
     "概率"
    ]
   },
   {
    "label": "数值",
    "text": "模型A：4 乘 0.5＋0 乘 0.5＝2分。",
    "visual": "number",
    "value": 2
   },
   {
    "label": "长期而非单次",
    "text": "重复次数多时平均结果趋向期望，但单次未必等于期望。",
    "visual": "chart",
    "value": [
     "单次",
     "长期"
    ]
   },
   {
    "label": "结论",
    "text": "期望相同不代表风险相同。",
    "visual": "compare",
    "value": [
     "平均相同",
     "波动不同"
    ]
   }
  ]
 },
 {
  "id": "stem-020",
  "title": "平均数还是中位数",
  "category": "数学",
  "style": "blackboard",
  "source": {
   "title": "OpenStax Introductory Statistics：均值和中位数",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data"
  },
  "beats": [
   {
    "label": "五个数",
    "text": "某组数据1、2、3、4、100，通常水平怎么看？",
    "visual": "grid",
    "value": [
     "1",
     "2",
     "3",
     "4",
     "100"
    ]
   },
   {
    "label": "平均",
    "text": "全部相加110，再除以5，得22。",
    "visual": "number",
    "value": 22
   },
   {
    "label": "排序",
    "text": "把五个数按大小一字排开。",
    "visual": "timeline",
    "value": [
     "1",
     "2",
     "3",
     "4",
     "100"
    ]
   },
   {
    "label": "中位数",
    "text": "取中间的第三个，等于3。",
    "visual": "number",
    "value": 3
   },
   {
    "label": "离群值",
    "text": "极端大值能将平均数拉高，中位数更耐受这种变化。",
    "visual": "compare",
    "value": [
     "均值22",
     "中位3"
    ]
   },
   {
    "label": "结论",
    "text": "先问想表达总量平均还是典型位置，再选统计量。",
    "visual": "diagram",
    "value": "看目的"
   }
  ]
 },
 {
  "id": "stem-021",
  "title": "条件概率：看见新信息后机会变了",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：概率术语",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology"
  },
  "beats": [
   {
    "label": "六面骰子",
    "text": "已知公平骰结果是偶数，掷到6的机会是多少？",
    "visual": "grid",
    "value": [
     "1",
     "2",
     "3",
     "4",
     "5",
     "6"
    ]
   },
   {
    "label": "条件",
    "text": "偶数这个信息排掉1、3、5。",
    "visual": "compare",
    "value": [
     "1",
     "3",
     "5"
    ]
   },
   {
    "label": "新样本空间",
    "text": "剩下2、4、6三个等可能结果。",
    "visual": "grid",
    "value": [
     "2",
     "4",
     "6"
    ]
   },
   {
    "label": "目标",
    "text": "其中只有6符合目标。",
    "visual": "number",
    "value": 6
   },
   {
    "label": "答案",
    "text": "条件下的概率是1/3，不再是1/6。",
    "visual": "number",
    "value": "1/3"
   },
   {
    "label": "关键",
    "text": "条件概率就是在已知事件的范围内重新计数。",
    "visual": "flow",
    "value": "重新计数"
   }
  ]
 },
 {
  "id": "stem-022",
  "title": "独立并不意味着互斥",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：概率术语",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology"
  },
  "beats": [
   {
    "label": "两次抛硬币",
    "text": "第一次正面，第二次正面的机会是不是变小了？",
    "visual": "compare",
    "value": [
     "第一次",
     "第二次"
    ]
   },
   {
    "label": "独立模型",
    "text": "公平且独立的抛掷中，第一次结果不改变第二次概率。",
    "visual": "grid",
    "value": [
     "P=0.5",
     "P=0.5"
    ]
   },
   {
    "label": "互斥",
    "text": "单次抛硬币中的正面和反面不能同时发生。",
    "visual": "diagram",
    "value": [
     "正面",
     "反面"
    ]
   },
   {
    "label": "同时发生",
    "text": "两次均正面可以发生，概率1/4。",
    "visual": "number",
    "value": "1/4"
   },
   {
    "label": "差别",
    "text": "互斥关注能否同现；独立关注是否改变概率。",
    "visual": "compare",
    "value": [
     "独立",
     "互斥"
    ]
   },
   {
    "label": "结论",
    "text": "有正概率的两个互斥事件一般不独立。",
    "visual": "flow",
    "value": "不可混淆"
   }
  ]
 },
 {
  "id": "stem-023",
  "title": "二项分布：三个硬币出现两次正面",
  "category": "数学",
  "style": "blackboard",
  "source": {
   "title": "OpenStax Introductory Statistics：二项分布与离散变量",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/4-chapter-review"
  },
  "beats": [
   {
    "label": "三个硬币",
    "text": "公平独立抛掷3次，恰好2次正面有多大概率？",
    "visual": "grid",
    "value": [
     "正",
     "正",
     "反"
    ]
   },
   {
    "label": "八条路径",
    "text": "每次两种结果，三个硬币共有8种等可能序列。",
    "visual": "diagram",
    "value": "2³=8"
   },
   {
    "label": "数出成功",
    "text": "正正反、正反正、反正正，一共3种。",
    "visual": "timeline",
    "value": [
     "正正反",
     "正反正",
     "反正正"
    ]
   },
   {
    "label": "答案",
    "text": "目标概率是3/8，也就是37.5%。",
    "visual": "number",
    "value": "37.5%"
   },
   {
    "label": "拓展",
    "text": "固定次数、独立、两种结果、同一成功概率，是二项模型条件。",
    "visual": "chart",
    "value": [
     "固定次数",
     "独立",
     "同概率"
    ]
   },
   {
    "label": "边界",
    "text": "若概率随之前结果改变，这个模型不直接适用。",
    "visual": "compare",
    "value": "模型条件"
   }
  ]
 },
 {
  "id": "stem-024",
  "title": "方差：一样平均不代表一样稳定",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：期望与标准差",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/4-2-mean-or-expected-value-and-standard-deviation"
  },
  "beats": [
   {
    "label": "两个小组",
    "text": "甲数据是2、2、2，乙是0、2、4，平均都是多少？",
    "visual": "compare",
    "value": [
     "2",
     "2",
     "2"
    ]
   },
   {
    "label": "相同平均",
    "text": "两组平均数都等于2。",
    "visual": "number",
    "value": 2
   },
   {
    "label": "计算离差",
    "text": "甲每项距离平均值为0；乙有两项偏离2。",
    "visual": "grid",
    "value": [
     "0",
     "2",
     "4"
    ]
   },
   {
    "label": "平方",
    "text": "将离差平方后平均，可度量总体波动。",
    "visual": "chart",
    "value": [
     "0",
     "0",
     "0"
    ]
   },
   {
    "label": "比较",
    "text": "甲总体方差是0；乙总体方差是8/3。",
    "visual": "number",
    "value": [
     "0",
     "8/3"
    ]
   },
   {
    "label": "结论",
    "text": "均值说明中心，方差说明围绕中心的离散程度。",
    "visual": "compare",
    "value": [
     "中心",
     "离散"
    ]
   }
  ]
 },
 {
  "id": "stem-025",
  "title": "增长10%再下降10%",
  "category": "数学",
  "style": "blackboard",
  "source": {
   "title": "OpenStax Prealgebra：百分比增减",
   "url": "https://openstax.org/books/prealgebra-2e/pages/6-2-solve-general-applications-of-percent"
  },
  "beats": [
   {
    "label": "猜结局",
    "text": "模拟100个单位先增加10%，再减少10%，能回到100吗？",
    "visual": "number",
    "value": 100
   },
   {
    "label": "第一次",
    "text": "100乘1.1，变为110。",
    "visual": "number",
    "value": 110
   },
   {
    "label": "第二次",
    "text": "110乘0.9，变为99。",
    "visual": "number",
    "value": 99
   },
   {
    "label": "反转",
    "text": "两次百分比的基准不是同一个数。",
    "visual": "compare",
    "value": [
     "基准100",
     "基准110"
    ]
   },
   {
    "label": "乘法",
    "text": "总体比率是1.1 乘 0.9＝0.99。",
    "visual": "diagram",
    "value": "1.1 乘 0.9=0.99"
   },
   {
    "label": "结论",
    "text": "连续百分比变化要相乘，不能简单相加。",
    "visual": "flow",
    "value": "连续倍率"
   }
  ]
 },
 {
  "id": "stem-026",
  "title": "复合增长：为何后期更快",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax College Algebra：指数函数",
   "url": "https://openstax.org/books/college-algebra-2e/pages/6-1-exponential-functions"
  },
  "beats": [
   {
    "label": "模拟增长",
    "text": "有100个单位，每轮增加10%，三轮后是多少？",
    "visual": "number",
    "value": 100
   },
   {
    "label": "第一轮",
    "text": "100 乘 1.1＝110。",
    "visual": "number",
    "value": 110
   },
   {
    "label": "第二轮",
    "text": "110 乘 1.1＝121。",
    "visual": "number",
    "value": 121
   },
   {
    "label": "第三轮",
    "text": "121 乘 1.1＝133.1。",
    "visual": "number",
    "value": 133.1
   },
   {
    "label": "曲线",
    "text": "倍率恒定意味着新增量随已有规模增加。",
    "visual": "chart",
    "value": [
     "100",
     "110",
     "121",
     "133.1"
    ]
   },
   {
    "label": "核心规律",
    "text": "相同增长率不代表相同增长量；这是指数模型。",
    "visual": "diagram",
    "value": "指数增长"
   }
  ]
 },
 {
  "id": "stem-027",
  "title": "抽样：为何不能只问朋友",
  "category": "数学",
  "style": "blackboard",
  "source": {
   "title": "OpenStax Introductory Statistics：统计学与抽样",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/1-1-definitions-of-statistics-probability-and-key-terms"
  },
  "beats": [
   {
    "label": "调查问题",
    "text": "想知道全校同学通勤时间，只问同寝室够吗？",
    "visual": "diagram",
    "value": "通勤时间"
   },
   {
    "label": "总体",
    "text": "目标是全校，而不是身边的人。",
    "visual": "grid",
    "value": [
     "全校学生"
    ]
   },
   {
    "label": "样本",
    "text": "从总体选择部分观察对象，以了解整体。",
    "visual": "flow",
    "value": [
     "总体",
     "样本"
    ]
   },
   {
    "label": "选择偏差",
    "text": "宿舍和课表相似可能让结论带偏。",
    "visual": "compare",
    "value": [
     "身边人",
     "全校"
    ]
   },
   {
    "label": "更好的设计",
    "text": "明确抽样范围，尽量让选择过程与待测答案无关。",
    "visual": "diagram",
    "value": [
     "抽样框",
     "随机选择"
    ]
   },
   {
    "label": "提醒",
    "text": "样本很大也不能自动修复系统性的选择偏差。",
    "visual": "chart",
    "value": "选择偏差"
   }
  ]
 },
 {
  "id": "stem-028",
  "title": "惯性：公交车刹车为什么人前倾",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：牛顿运动定律",
   "url": "https://openstax.org/books/college-physics-2e/pages/4-section-summary"
  },
  "beats": [
   {
    "label": "突然刹车",
    "text": "公交车减速，乘客为什么容易向前倾？",
    "visual": "diagram",
    "value": "公交车"
   },
   {
    "label": "之前同速",
    "text": "人和车原本以相近速度向前运动。",
    "visual": "timeline",
    "value": [
     "同速",
     "向前"
    ]
   },
   {
    "label": "车先减速",
    "text": "车受到导致减速的合力，车速改变。",
    "visual": "flow",
    "value": [
     "车",
     "减速"
    ]
   },
   {
    "label": "身体惯性",
    "text": "人体上部趋向保持原运动，支撑处却随车减速。",
    "visual": "diagram",
    "value": [
     "身体",
     "惯性"
    ]
   },
   {
    "label": "平衡修正",
    "text": "扶稳或改变姿势，人体与车之间的力改变运动。",
    "visual": "compare",
    "value": [
     "车速",
     "人体速度"
    ]
   },
   {
    "label": "核心",
    "text": "物体改变速度需要合外力，不是凭空产生向前推力。",
    "visual": "number",
    "value": "需要合力"
   }
  ]
 },
 {
  "id": "stem-029",
  "title": "为什么质量越大越难推动",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：牛顿运动定律",
   "url": "https://openstax.org/books/college-physics-2e/pages/4-section-summary"
  },
  "beats": [
   {
    "label": "空车满车",
    "text": "相同水平合力推两个不同质量的小车，谁加速更快？",
    "visual": "compare",
    "value": [
     "空车",
     "满车"
    ]
   },
   {
    "label": "定义",
    "text": "牛顿第二定律：合力等于质量乘加速度。",
    "visual": "diagram",
    "value": "F=ma"
   },
   {
    "label": "保持合力",
    "text": "若合力都是6N，轻车质量2kg。",
    "visual": "number",
    "value": [
     "6N",
     "2kg"
    ]
   },
   {
    "label": "计算",
    "text": "轻车加速度3m/s²，6kg重车为1m/s²。",
    "visual": "compare",
    "value": [
     "3m/s²",
     "1m/s²"
    ]
   },
   {
    "label": "注意",
    "text": "比较时应指合力相同，并考虑真实摩擦。",
    "visual": "flow",
    "value": "合力固定"
   },
   {
    "label": "结论",
    "text": "合力固定时，质量越大，加速度越小。",
    "visual": "chart",
    "value": "质量与加速度"
   }
  ]
 },
 {
  "id": "stem-030",
  "title": "安全垫为何能降低碰撞冲击",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：动量和冲量",
   "url": "https://openstax.org/books/college-physics-2e/pages/8-section-summary"
  },
  "beats": [
   {
    "label": "两个落地模型",
    "text": "同一物体减速到静止：硬地还是缓冲材料更柔和？",
    "visual": "compare",
    "value": [
     "硬地",
     "缓冲垫"
    ]
   },
   {
    "label": "动量",
    "text": "从相同初速度停止，动量改变量相同。",
    "visual": "diagram",
    "value": "p=mv"
   },
   {
    "label": "冲量",
    "text": "平均合力乘作用时间，等于动量改变量。",
    "visual": "number",
    "value": "J=FΔt"
   },
   {
    "label": "延长时间",
    "text": "缓冲垫变形，通常延长减速过程。",
    "visual": "timeline",
    "value": [
     "短时间",
     "长时间"
    ]
   },
   {
    "label": "平均力",
    "text": "在同样动量改变量下，作用时间长，平均合力较小。",
    "visual": "chart",
    "value": [
     "大平均力",
     "小平均力"
    ]
   },
   {
    "label": "边界",
    "text": "实际峰值还取决于力随时间的变化。",
    "visual": "compare",
    "value": "峰值另算"
   }
  ]
 },
 {
  "id": "stem-031",
  "title": "压力：为什么宽底容易支撑",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：流体静力学",
   "url": "https://openstax.org/books/college-physics-2e/pages/11-section-summary"
  },
  "beats": [
   {
    "label": "两个脚印",
    "text": "一样重的物体，底面积改变时平均压强怎样变？",
    "visual": "compare",
    "value": [
     "小底面",
     "大底面"
    ]
   },
   {
    "label": "定义",
    "text": "平均压强是垂直作用力除以受力面积。",
    "visual": "diagram",
    "value": "p=F/A"
   },
   {
    "label": "受力固定",
    "text": "100N作用在0.1m²，压强1000Pa。",
    "visual": "number",
    "value": "1000Pa"
   },
   {
    "label": "面积扩大",
    "text": "若面积变成0.2m²，压强500Pa。",
    "visual": "number",
    "value": "500Pa"
   },
   {
    "label": "例子",
    "text": "雪地鞋用较大支撑面积，减小平均压强。",
    "visual": "diagram",
    "value": [
     "重量",
     "接触面积"
    ]
   },
   {
    "label": "结论",
    "text": "力相同，扩大接触面积可降低平均压强。",
    "visual": "compare",
    "value": "面积增大"
   }
  ]
 },
 {
  "id": "stem-032",
  "title": "浮力：钢做的船为何不沉",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：阿基米德原理",
   "url": "https://openstax.org/books/college-physics-2e/pages/11-7-archimedes-principle"
  },
  "beats": [
   {
    "label": "一块钢和钢船",
    "text": "钢密度比水大，钢船却能漂浮，哪里变了？",
    "visual": "compare",
    "value": [
     "钢块",
     "钢船"
    ]
   },
   {
    "label": "浮力来源",
    "text": "浸入流体的物体受到向上的浮力。",
    "visual": "diagram",
    "value": [
     "水",
     "浮力"
    ]
   },
   {
    "label": "排液重量",
    "text": "阿基米德原理：浮力等于排开流体的重量。",
    "visual": "number",
    "value": "排水重量"
   },
   {
    "label": "形状改变",
    "text": "空心船体可以在不太重时排开足够多水。",
    "visual": "flow",
    "value": [
     "中空",
     "排液"
    ]
   },
   {
    "label": "平衡",
    "text": "漂浮时浮力与总重量相等。",
    "visual": "compare",
    "value": [
     "浮力",
     "重力"
    ]
   },
   {
    "label": "边界",
    "text": "超载或进水可能使船无法维持安全漂浮。",
    "visual": "diagram",
    "value": "防止超载"
   }
  ]
 },
 {
  "id": "stem-033",
  "title": "水越深为什么压强越高",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：流体静力学",
   "url": "https://openstax.org/books/college-physics-2e/pages/11-section-summary"
  },
  "beats": [
   {
    "label": "两个深度",
    "text": "静止水中同一容器，较深位置的压强是怎样的？",
    "visual": "diagram",
    "value": [
     "浅处",
     "深处"
    ]
   },
   {
    "label": "液柱",
    "text": "更深位置上方承受的液体柱通常更高。",
    "visual": "grid",
    "value": [
     "液柱",
     "深度"
    ]
   },
   {
    "label": "关系",
    "text": "均匀流体静止时，压强增加量等于ρgh。",
    "visual": "number",
    "value": "ρgh"
   },
   {
    "label": "翻倍",
    "text": "在相同密度与重力下，深度加倍，液体造成的压强增量也加倍。",
    "visual": "chart",
    "value": [
     "深度1",
     "深度2"
    ]
   },
   {
    "label": "基准",
    "text": "绝对压强还应计入液面上的压强。",
    "visual": "compare",
    "value": [
     "液面压强",
     "液柱增量"
    ]
   },
   {
    "label": "结论",
    "text": "在同种静止流体中，压强随深度增加。",
    "visual": "diagram",
    "value": "随深度增大"
   }
  ]
 },
 {
  "id": "stem-034",
  "title": "光的折射：水里筷子为何弯",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：几何光学",
   "url": "https://openstax.org/books/college-physics-2e/pages/25-section-summary"
  },
  "beats": [
   {
    "label": "水中筷子",
    "text": "从侧面看，筷子似乎在水面处被折断。",
    "visual": "diagram",
    "value": "筷子"
   },
   {
    "label": "改变介质",
    "text": "光从水进入空气，传播速度不同。",
    "visual": "flow",
    "value": [
     "空气",
     "水"
    ]
   },
   {
    "label": "光线改向",
    "text": "斜着跨过界面时，光线方向通常会改变。",
    "visual": "grid",
    "value": [
     "入射",
     "折射"
    ]
   },
   {
    "label": "反向推断",
    "text": "眼睛沿到达的光线方向估计物体位置。",
    "visual": "diagram",
    "value": [
     "眼睛",
     "反向延长"
    ]
   },
   {
    "label": "错位",
    "text": "水下部分的视位置改变，于是看起来弯了。",
    "visual": "compare",
    "value": [
     "实物",
     "视位置"
    ]
   },
   {
    "label": "实际",
    "text": "筷子没有真的折断，这正是折射造成的视觉效果。",
    "visual": "timeline",
    "value": "光线改向"
   }
  ]
 },
 {
  "id": "stem-035",
  "title": "多普勒效应：驶近声调为何偏高",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：声音与多普勒效应",
   "url": "https://openstax.org/books/college-physics-2e/pages/17-section-summary"
  },
  "beats": [
   {
    "label": "路旁听声",
    "text": "声源驶近和驶离时，同一个发声器听起来为什么不同？",
    "visual": "compare",
    "value": [
     "驶近",
     "驶离"
    ]
   },
   {
    "label": "波峰",
    "text": "声音向外传播，一连串波峰到达耳朵。",
    "visual": "orbit",
    "value": [
     "波峰",
     "波谷"
    ]
   },
   {
    "label": "驶近",
    "text": "声源朝观察者运动，前方相邻波峰间距缩短。",
    "visual": "diagram",
    "value": [
     "短波长",
     "高频"
    ]
   },
   {
    "label": "驶离",
    "text": "声源远离观察者，后方相邻波峰间距增大。",
    "visual": "compare",
    "value": [
     "长波长",
     "低频"
    ]
   },
   {
    "label": "频率",
    "text": "在相同传播介质下，波长较短对应较高频率。",
    "visual": "chart",
    "value": [
     "频率",
     "波长"
    ]
   },
   {
    "label": "关键",
    "text": "观察到的频率取决于声源和观察者的相对运动。",
    "visual": "flow",
    "value": "相对运动"
   }
  ]
 },
 {
  "id": "stem-036",
  "title": "电阻：为什么电流不是越大越好",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：电流、电阻和欧姆定律",
   "url": "https://openstax.org/books/college-physics-2e/pages/20-section-summary"
  },
  "beats": [
   {
    "label": "两条回路",
    "text": "相同电压接不同的电阻，哪条电流较大？",
    "visual": "compare",
    "value": [
     "3Ω",
     "6Ω"
    ]
   },
   {
    "label": "欧姆定律",
    "text": "对满足欧姆定律的元件，I等于V除以R。",
    "visual": "diagram",
    "value": "I=V/R"
   },
   {
    "label": "电压固定",
    "text": "6V接3Ω电阻，电流2A。",
    "visual": "number",
    "value": "2A"
   },
   {
    "label": "电阻加倍",
    "text": "6V接6Ω电阻，电流1A。",
    "visual": "number",
    "value": "1A"
   },
   {
    "label": "边界",
    "text": "真实元件可能发热，电阻不一定恒定。",
    "visual": "chart",
    "value": "温度影响"
   },
   {
    "label": "核心",
    "text": "相同电压与欧姆条件下，电阻更大，电流更小。",
    "visual": "compare",
    "value": [
     "电阻大",
     "电流小"
    ]
   }
  ]
 },
 {
  "id": "stem-037",
  "title": "串联与并联：为什么电器不能全串起来",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：直流电路",
   "url": "https://openstax.org/books/college-physics-2e/pages/21-section-summary"
  },
  "beats": [
   {
    "label": "两盏理想灯",
    "text": "一个开关断开，所有灯都必须熄灭吗？",
    "visual": "diagram",
    "value": [
     "串联",
     "并联"
    ]
   },
   {
    "label": "串联",
    "text": "只有一条电流路径，任意处断开会切断回路。",
    "visual": "flow",
    "value": [
     "电源",
     "灯A",
     "灯B"
    ]
   },
   {
    "label": "并联",
    "text": "多个支路连接在相同的两节点上。",
    "visual": "grid",
    "value": [
     "支路A",
     "支路B"
    ]
   },
   {
    "label": "支路断开",
    "text": "一支路开路，其余支路仍可有电流。",
    "visual": "compare",
    "value": [
     "开路",
     "剩余支路"
    ]
   },
   {
    "label": "关系",
    "text": "串联各元件电流相同；并联各支路两端电压相同。",
    "visual": "number",
    "value": [
     "串联同流",
     "并联同压"
    ]
   },
   {
    "label": "结论",
    "text": "并联结构使各支路可以在一定条件下相互独立工作。",
    "visual": "diagram",
    "value": "支路独立"
   }
  ]
 },
 {
  "id": "stem-038",
  "title": "力矩：门把手为何在门边上",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：静力学和力矩",
   "url": "https://openstax.org/books/college-physics-2e/pages/9-section-summary"
  },
  "beats": [
   {
    "label": "两次推门",
    "text": "同样用力，推门轴旁和门边缘，哪次更容易转动？",
    "visual": "compare",
    "value": [
     "近门轴",
     "远门轴"
    ]
   },
   {
    "label": "转动中心",
    "text": "门绕铰链旋转。",
    "visual": "diagram",
    "value": [
     "铰链",
     "转动轴"
    ]
   },
   {
    "label": "力臂",
    "text": "力矩大小等于力乘以垂直力臂。",
    "visual": "number",
    "value": "τ=F 乘 力臂"
   },
   {
    "label": "计算",
    "text": "10N作用力的垂直力臂0.8m，对铰链力矩8N·m。",
    "visual": "number",
    "value": "8 N·m"
   },
   {
    "label": "近门轴",
    "text": "若力臂只有0.1m，同样力矩仅1N·m。",
    "visual": "compare",
    "value": "1 N·m"
   },
   {
    "label": "答案",
    "text": "门把手靠远端能提供较大的力臂。",
    "visual": "flow",
    "value": "加长力臂"
   }
  ]
 },
 {
  "id": "stem-039",
  "title": "热胀冷缩：桥面为何留缝",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：温度、热膨胀",
   "url": "https://openstax.org/books/college-physics-2e/pages/13-section-summary"
  },
  "beats": [
   {
    "label": "长桥两端",
    "text": "天气从冷到热时，一段金属梁长度会发生什么？",
    "visual": "diagram",
    "value": "金属梁"
   },
   {
    "label": "温度变化",
    "text": "大多数常见材料在线性范围内，升温会膨胀。",
    "visual": "flow",
    "value": [
     "低温",
     "高温"
    ]
   },
   {
    "label": "比例",
    "text": "线膨胀近似满足ΔL＝αLΔT。",
    "visual": "number",
    "value": "ΔL=αLΔT"
   },
   {
    "label": "长度越长",
    "text": "同种材料、相同温差，较长构件长度改变更多。",
    "visual": "compare",
    "value": [
     "短梁",
     "长梁"
    ]
   },
   {
    "label": "预留空间",
    "text": "伸缩接头允许构件产生相应位移。",
    "visual": "timeline",
    "value": [
     "伸缩缝",
     "位移"
    ]
   },
   {
    "label": "提醒",
    "text": "具体结构还需按材料、约束和工程规范设计。",
    "visual": "diagram",
    "value": "规范设计"
   }
  ]
 },
 {
  "id": "stem-040",
  "title": "光伏电池为何在亮处产生电能",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "美国能源部：Solar Photovoltaic Cell Basics",
   "url": "https://www.energy.gov/cmei/systems/solar-photovoltaic-cell-basics"
  },
  "beats": [
   {
    "label": "一块太阳能电池",
    "text": "没有机械转子，它怎么能从光得到电能？",
    "visual": "diagram",
    "value": "太阳能电池"
   },
   {
    "label": "光子",
    "text": "光携带能量。",
    "visual": "orbit",
    "value": "光子"
   },
   {
    "label": "半导体",
    "text": "适当能量的光被吸收，可产生可移动的电荷载流子。",
    "visual": "grid",
    "value": [
     "半导体",
     "载流子"
    ]
   },
   {
    "label": "内建电场",
    "text": "电池结构使载流子被分离并导向外电路。",
    "visual": "flow",
    "value": [
     "电场",
     "分离"
    ]
   },
   {
    "label": "外电路",
    "text": "接上合适负载时，电流可向负载供能。",
    "visual": "diagram",
    "value": [
     "电流",
     "负载"
    ]
   },
   {
    "label": "边界",
    "text": "光强、温度、材料和负载都影响实际输出。",
    "visual": "chart",
    "value": [
     "光强",
     "温度"
    ]
   }
  ]
 },
 {
  "id": "nature-001",
  "title": "土里有肥，为什么植物还会缺营养？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "明尼苏达大学推广部：土壤 pH",
   "url": "https://blog-fruit-vegetable-ipm.extension.umn.edu/2021/10/does-your-soil-have-high-ph-fall-is.html"
  },
  "beats": [
   {
    "label": "有肥却缺肥",
    "text": "土壤里有养分，根也可能吸收困难。",
    "visual": "diagram",
    "value": [
     "土壤",
     "根系",
     "养分"
    ]
   },
   {
    "label": "酸碱度",
    "text": "pH 会影响许多营养元素的可利用程度。",
    "visual": "number",
    "value": {
     "label": "近中性 pH",
     "number": 7
    }
   },
   {
    "label": "偏离适宜范围",
    "text": "土壤酸碱性不适合时，某些养分更难被吸收。",
    "visual": "compare",
    "value": [
     "酸性",
     "碱性"
    ]
   },
   {
    "label": "不同植物",
    "text": "蓝莓偏好酸性土壤，许多蔬菜偏好近中性。",
    "visual": "compare",
    "value": [
     "蓝莓",
     "常见蔬菜"
    ]
   },
   {
    "label": "先测再改",
    "text": "只观察叶色，很难判断到底缺什么。",
    "visual": "grid",
    "value": [
     "叶片",
     "土壤检测"
    ]
   },
   {
    "label": "记住原则",
    "text": "养分总量和植物可利用量，不是一回事。",
    "visual": "flow",
    "value": [
     "总量",
     "可利用量"
    ]
   }
  ]
 },
 {
  "id": "nature-002",
  "title": "一层稻草为什么能让菜地少浇水？",
  "category": "植物与农业",
  "style": "ink",
  "source": {
   "title": "明尼苏达大学推广部：土壤覆盖",
   "url": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health"
  },
  "beats": [
   {
    "label": "两块菜地",
    "text": "一块裸土，一块覆盖稻草。",
    "visual": "compare",
    "value": [
     "裸土",
     "稻草"
    ]
   },
   {
    "label": "太阳照射",
    "text": "裸土水分更容易从表土蒸发。",
    "visual": "diagram",
    "value": [
     "阳光",
     "表土",
     "水汽"
    ]
   },
   {
    "label": "覆盖层",
    "text": "稻草降低蒸发并缓和土温变化。",
    "visual": "flow",
    "value": [
     "覆盖层",
     "水分保留"
    ]
   },
   {
    "label": "留住水分",
    "text": "根附近的湿度变化可以更小。",
    "visual": "chart",
    "value": [
     "裸土",
     "覆盖土"
    ]
   },
   {
    "label": "慢慢分解",
    "text": "有机覆盖物分解后还能增加有机质。",
    "visual": "timeline",
    "value": [
     "稻草",
     "分解",
     "有机质"
    ]
   },
   {
    "label": "结果",
    "text": "覆盖不是制造水，而是减少损失。",
    "visual": "compare",
    "value": [
     "蒸发损失",
     "湿度保持"
    ]
   }
  ]
 },
 {
  "id": "nature-003",
  "title": "为什么番茄地不能总种番茄？",
  "category": "植物与农业",
  "style": "warm-paper",
  "source": {
   "title": "明尼苏达大学推广部：预防园艺病害",
   "url": "https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-problems/preventing-plant-diseases-in-the-garden"
  },
  "beats": [
   {
    "label": "同一片地",
    "text": "如果年年种番茄，会怎样？",
    "visual": "grid",
    "value": [
     "番茄",
     "番茄",
     "番茄"
    ]
   },
   {
    "label": "病害积累",
    "text": "一些病原能在土壤或植物残体中存留。",
    "visual": "timeline",
    "value": [
     "种植",
     "病原存留",
     "再感染"
    ]
   },
   {
    "label": "换种策略",
    "text": "下一季换一种不同科的作物。",
    "visual": "flow",
    "value": [
     "番茄",
     "不同科作物"
    ]
   },
   {
    "label": "切断循环",
    "text": "宿主减少，可降低某些病害延续的机会。",
    "visual": "diagram",
    "value": [
     "宿主",
     "病原",
     "轮换"
    ]
   },
   {
    "label": "不是万能",
    "text": "不同病原的存活与传播方式不同。",
    "visual": "compare",
    "value": [
     "土传病原",
     "其它传播"
    ]
   },
   {
    "label": "轮作核心",
    "text": "变换作物家族，而不只是改变种植品种。",
    "visual": "grid",
    "value": [
     "茄科",
     "豆科",
     "禾本科"
    ]
   }
  ]
 },
 {
  "id": "nature-004",
  "title": "豆类为什么能从空气中获得氮？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "明尼苏达大学推广部：健康土壤",
   "url": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/living-soil-healthy-garden"
  },
  "beats": [
   {
    "label": "空气宝库",
    "text": "空气里有氮，植物能直接吸收吗？",
    "visual": "diagram",
    "value": [
     "空气氮",
     "植株"
    ]
   },
   {
    "label": "利用困难",
    "text": "多数植物不能直接利用分子氮。",
    "visual": "compare",
    "value": [
     "分子氮",
     "可利用氮"
    ]
   },
   {
    "label": "根瘤伙伴",
    "text": "豆科根部一些细菌会与植株共生。",
    "visual": "diagram",
    "value": [
     "根瘤",
     "共生菌"
    ]
   },
   {
    "label": "生物固氮",
    "text": "伙伴把氮转成植物更能利用的形态。",
    "visual": "flow",
    "value": [
     "氮气",
     "固氮细菌",
     "植物"
    ]
   },
   {
    "label": "互相提供",
    "text": "植株为细菌提供碳源等生存条件。",
    "visual": "flow",
    "value": [
     "植株",
     "碳源",
     "根瘤菌"
    ]
   },
   {
    "label": "答案",
    "text": "豆类不是独自抓氮，而是借助共生伙伴。",
    "visual": "compare",
    "value": [
     "独自吸氮",
     "共生固氮"
    ]
   }
  ]
 },
 {
  "id": "nature-005",
  "title": "蜜蜂为什么影响水果收成？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "明尼苏达大学推广部：农场授粉",
   "url": "https://extension.umn.edu/agriculture/specialty-crops/pollination"
  },
  "beats": [
   {
    "label": "一朵花",
    "text": "有花一定会结出果实吗？",
    "visual": "diagram",
    "value": [
     "花",
     "幼果"
    ]
   },
   {
    "label": "花粉传递",
    "text": "许多作物需让花粉到达适合的位置。",
    "visual": "flow",
    "value": [
     "花药",
     "花粉",
     "柱头"
    ]
   },
   {
    "label": "小小访客",
    "text": "蜜蜂等昆虫访花时可携带花粉。",
    "visual": "diagram",
    "value": [
     "蜜蜂",
     "花朵",
     "花粉"
    ]
   },
   {
    "label": "受精发育",
    "text": "成功授粉可支持受精和种子发育。",
    "visual": "timeline",
    "value": [
     "授粉",
     "受精",
     "结实"
    ]
   },
   {
    "label": "不同需求",
    "text": "各作物对授粉者的依赖程度不同。",
    "visual": "compare",
    "value": [
     "高依赖",
     "低依赖"
    ]
   },
   {
    "label": "守护伙伴",
    "text": "多样的授粉者有助于许多作物结果。",
    "visual": "grid",
    "value": [
     "蜜蜂",
     "蝶",
     "其他昆虫"
    ]
   }
  ]
 },
 {
  "id": "nature-006",
  "title": "为什么播种太深反而不容易发芽出土？",
  "category": "植物与农业",
  "style": "warm-paper",
  "source": {
   "title": "明尼苏达大学推广部：蔬菜播种",
   "url": "https://extension.umn.edu/som/node/8861"
  },
  "beats": [
   {
    "label": "播种选择",
    "text": "种子埋在浅处还是深处？",
    "visual": "compare",
    "value": [
     "浅处",
     "深处"
    ]
   },
   {
    "label": "位置不同",
    "text": "不同种子适合的播种深度有所不同。",
    "visual": "grid",
    "value": [
     "小粒种子",
     "大粒种子"
    ]
   },
   {
    "label": "出土距离",
    "text": "埋得太深，幼芽到达地面要走更远。",
    "visual": "diagram",
    "value": [
     "土表",
     "种子",
     "幼芽"
    ]
   },
   {
    "label": "土壤差异",
    "text": "沙土和黏土的适宜播深也可能不同。",
    "visual": "compare",
    "value": [
     "沙土",
     "黏土"
    ]
   },
   {
    "label": "看说明",
    "text": "根据作物、土壤和当地条件选择播深。",
    "visual": "flow",
    "value": [
     "作物需求",
     "土壤",
     "适宜深度"
    ]
   },
   {
    "label": "核心",
    "text": "不是越深越好，而是给幼苗合适起点。",
    "visual": "diagram",
    "value": [
     "萌发",
     "出土"
    ]
   }
  ]
 },
 {
  "id": "nature-007",
  "title": "滴灌为什么把水送到根旁？",
  "category": "植物与农业",
  "style": "blueprint",
  "source": {
   "title": "明尼苏达大学推广部：蔬菜灌溉策略",
   "url": "https://extension.umn.edu/agriculture/specialty-crops/vegetable-farming/irrigation-strategies-for-vegetables"
  },
  "beats": [
   {
    "label": "两种浇法",
    "text": "整片淋湿，还是根旁慢慢滴水？",
    "visual": "compare",
    "value": [
     "漫灌",
     "滴灌"
    ]
   },
   {
    "label": "根区",
    "text": "植物根系需要可吸收的土壤水。",
    "visual": "diagram",
    "value": [
     "根区",
     "孔隙水"
    ]
   },
   {
    "label": "滴水管",
    "text": "滴灌将水送到作物附近的局部区域。",
    "visual": "flow",
    "value": [
     "水管",
     "滴头",
     "根区"
    ]
   },
   {
    "label": "逐渐扩散",
    "text": "水进入土壤后向周围的孔隙扩散。",
    "visual": "diagram",
    "value": [
     "土粒",
     "水滴",
     "湿润区"
    ]
   },
   {
    "label": "因地制宜",
    "text": "灌溉量、频次随土壤和生长阶段调整。",
    "visual": "chart",
    "value": [
     "不同土壤",
     "不同阶段"
    ]
   },
   {
    "label": "核心",
    "text": "有效浇水的目标是让根系获得适量水。",
    "visual": "flow",
    "value": [
     "监测",
     "灌溉",
     "根系"
    ]
   }
  ]
 },
 {
  "id": "nature-008",
  "title": "地里暂时没有蔬菜，为什么还要种草？",
  "category": "植物与农业",
  "style": "ink",
  "source": {
   "title": "明尼苏达大学推广部：覆盖作物选择",
   "url": "https://extension.umn.edu/vegetable-farming-minnesota/cover-crop-selection-vegetable-growers"
  },
  "beats": [
   {
    "label": "空闲地块",
    "text": "收完菜后的土地要一直空着吗？",
    "visual": "grid",
    "value": [
     "空白田地",
     "覆盖田地"
    ]
   },
   {
    "label": "覆盖作物",
    "text": "播下适合当地条件的草类或豆科作物。",
    "visual": "diagram",
    "value": [
     "覆盖作物",
     "根系"
    ]
   },
   {
    "label": "遮住土表",
    "text": "地表覆盖有助于减少侵蚀、压制杂草。",
    "visual": "compare",
    "value": [
     "裸露表土",
     "植被覆盖"
    ]
   },
   {
    "label": "根和残体",
    "text": "植物生长与分解可带来有机物。",
    "visual": "flow",
    "value": [
     "植物残体",
     "分解",
     "有机质"
    ]
   },
   {
    "label": "不同任务",
    "text": "草类和豆类常有各自的土壤改良作用。",
    "visual": "compare",
    "value": [
     "草类",
     "豆科"
    ]
   },
   {
    "label": "下一季",
    "text": "覆盖作物不是都为卖果实，是为照料土地。",
    "visual": "timeline",
    "value": [
     "收菜",
     "覆盖生长",
     "下一季"
    ]
   }
  ]
 },
 {
  "id": "nature-009",
  "title": "播种为什么先看土温，不只看日历？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "明尼苏达大学推广部：蔬菜播种",
   "url": "https://extension.umn.edu/som/node/8861"
  },
  "beats": [
   {
    "label": "春天到了",
    "text": "日历说春天，种子就一定能顺利萌发吗？",
    "visual": "timeline",
    "value": [
     "日期",
     "土温"
    ]
   },
   {
    "label": "地温",
    "text": "种子萌发需要适宜的温度和水分。",
    "visual": "diagram",
    "value": [
     "种子",
     "适宜土温",
     "水分"
    ]
   },
   {
    "label": "作物差异",
    "text": "生菜等较耐凉，瓜类通常喜更温暖的土。",
    "visual": "compare",
    "value": [
     "耐凉作物",
     "喜温作物"
    ]
   },
   {
    "label": "地面与空气",
    "text": "暖和的午后，土壤可能还没有暖起来。",
    "visual": "chart",
    "value": [
     "空气",
     "土壤"
    ]
   },
   {
    "label": "测量",
    "text": "看作物需求与实际土温，再决定播期。",
    "visual": "flow",
    "value": [
     "测土温",
     "查需求",
     "播种"
    ]
   },
   {
    "label": "牢记",
    "text": "日历给参考，土壤条件关系到种子的起跑。",
    "visual": "compare",
    "value": [
     "日历",
     "实际土温"
    ]
   }
  ]
 },
 {
  "id": "nature-010",
  "title": "为什么沙土容易把部分肥料冲走？",
  "category": "植物与农业",
  "style": "blueprint",
  "source": {
   "title": "明尼苏达大学推广部：植物施肥指南",
   "url": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/quick-guide-to-fertilizing-plants"
  },
  "beats": [
   {
    "label": "一把沙土",
    "text": "浇下的水去哪了？",
    "visual": "diagram",
    "value": [
     "土粒",
     "水",
     "根系"
    ]
   },
   {
    "label": "较大孔隙",
    "text": "水在许多沙质土壤中向下移动较快。",
    "visual": "flow",
    "value": [
     "水流",
     "孔隙"
    ]
   },
   {
    "label": "溶解养分",
    "text": "硝态氮等部分养分会跟随水向下移动。",
    "visual": "diagram",
    "value": [
     "溶解养分",
     "渗滤"
    ]
   },
   {
    "label": "根区之外",
    "text": "它们若离开有效根区，植物便更难获得。",
    "visual": "compare",
    "value": [
     "根区内",
     "根区外"
    ]
   },
   {
    "label": "少量适时",
    "text": "按作物和土壤检测结果安排施肥、灌水。",
    "visual": "timeline",
    "value": [
     "测土",
     "按需施肥",
     "灌溉"
    ]
   },
   {
    "label": "结论",
    "text": "能被根吸收的肥料，才是有效的养分。",
    "visual": "flow",
    "value": [
     "养分",
     "根系",
     "作物"
    ]
   }
  ]
 },
 {
  "id": "nature-011",
  "title": "切开的苹果为什么变棕？",
  "category": "厨房科学",
  "style": "warm-paper",
  "source": {
   "title": "威斯康星大学麦迪逊分校：苹果褐变",
   "url": "https://news.wisc.edu/curiosities-why-do-apple-slices-turn-brown/"
  },
  "beats": [
   {
    "label": "刚切开",
    "text": "白色果肉，放一会就变色。",
    "visual": "compare",
    "value": [
     "切开时",
     "变棕后"
    ]
   },
   {
    "label": "细胞破裂",
    "text": "刀切开细胞，让里面的物质相遇。",
    "visual": "diagram",
    "value": [
     "刀",
     "细胞",
     "内部物质"
    ]
   },
   {
    "label": "接触氧气",
    "text": "多酚氧化酶参与反应。",
    "visual": "flow",
    "value": [
     "空气",
     "多酚",
     "酶"
    ]
   },
   {
    "label": "颜色出现",
    "text": "多酚被氧化后形成有色产物。",
    "visual": "diagram",
    "value": [
     "反应物",
     "有色产物"
    ]
   },
   {
    "label": "变化加深",
    "text": "颜色随反应过程逐渐改变。",
    "visual": "timeline",
    "value": [
     "切开",
     "褐变",
     "颜色加深"
    ]
   },
   {
    "label": "答案",
    "text": "这是酶促褐变，不是果肉突然被火烤过。",
    "visual": "compare",
    "value": [
     "酶促褐变",
     "火烤"
    ]
   }
  ]
 },
 {
  "id": "nature-012",
  "title": "熟香蕉为什么会加速旁边苹果变熟？",
  "category": "厨房科学",
  "style": "warm-paper",
  "source": {
   "title": "犹他州立大学推广部：乙烯与植物",
   "url": "https://extension.usu.edu/planthealth/files/ph-newsletter/PlantHealthNews-spring-summer24.pdf#page=7"
  },
  "beats": [
   {
    "label": "水果放一起",
    "text": "成熟香蕉旁边的苹果可能更快成熟。",
    "visual": "compare",
    "value": [
     "香蕉",
     "苹果"
    ]
   },
   {
    "label": "看不见的气体",
    "text": "许多水果在成熟中释放植物激素乙烯。",
    "visual": "diagram",
    "value": [
     "乙烯",
     "成熟果实"
    ]
   },
   {
    "label": "信号传递",
    "text": "乙烯扩散到周围的空气中。",
    "visual": "flow",
    "value": [
     "释放",
     "空气扩散",
     "敏感果实"
    ]
   },
   {
    "label": "敏感水果",
    "text": "对乙烯敏感的水果可能加快成熟变化。",
    "visual": "timeline",
    "value": [
     "未熟",
     "成熟",
     "过熟"
    ]
   },
   {
    "label": "并非全部",
    "text": "不同水果对乙烯的产生和反应不同。",
    "visual": "grid",
    "value": [
     "敏感水果",
     "不敏感水果"
    ]
   },
   {
    "label": "答案",
    "text": "果实之间可以通过化学信号相互影响。",
    "visual": "flow",
    "value": [
     "乙烯信号",
     "成熟反应"
    ]
   }
  ]
 },
 {
  "id": "nature-013",
  "title": "面包里的洞是谁吹出来的？",
  "category": "厨房科学",
  "style": "warm-paper",
  "source": {
   "title": "密歇根大学化工百科：面包制造",
   "url": "https://encyclopedia.che.engin.umich.edu/bread/"
  },
  "beats": [
   {
    "label": "切开面包",
    "text": "为什么面包的内部有很多小气孔？",
    "visual": "diagram",
    "value": [
     "面包",
     "气孔"
    ]
   },
   {
    "label": "微生物",
    "text": "酵母利用面团中的可发酵糖。",
    "visual": "flow",
    "value": [
     "酵母",
     "糖",
     "发酵"
    ]
   },
   {
    "label": "气体产生",
    "text": "发酵时产生二氧化碳。",
    "visual": "diagram",
    "value": [
     "酵母",
     "二氧化碳"
    ]
   },
   {
    "label": "弹性网络",
    "text": "水和面粉形成的面筋网络能包住气体。",
    "visual": "grid",
    "value": [
     "面筋网",
     "气泡"
    ]
   },
   {
    "label": "加热定型",
    "text": "面团膨胀并在烘烤中逐渐定型。",
    "visual": "timeline",
    "value": [
     "混合",
     "发酵",
     "烘烤"
    ]
   },
   {
    "label": "结果",
    "text": "发酵产气加上结构留气，形成松软气孔。",
    "visual": "compare",
    "value": [
     "产气",
     "留气"
    ]
   }
  ]
 },
 {
  "id": "nature-014",
  "title": "小小玉米粒如何变成白色爆米花？",
  "category": "厨房科学",
  "style": "warm-paper",
  "source": {
   "title": "普渡大学农业学院：爆米花外壳",
   "url": "https://ag.purdue.edu/news/2020/02/whats-under-the-shell-of-this-popular-snack.html"
  },
  "beats": [
   {
    "label": "最小压力锅",
    "text": "一粒爆米花玉米里有什么？",
    "visual": "diagram",
    "value": [
     "外壳",
     "淀粉",
     "水分"
    ]
   },
   {
    "label": "内部水分",
    "text": "水分被坚硬外壳包在淀粉组织里。",
    "visual": "diagram",
    "value": [
     "水滴",
     "坚硬外壳"
    ]
   },
   {
    "label": "开始加热",
    "text": "内部水汽形成，压力逐渐升高。",
    "visual": "chart",
    "value": [
     "加热",
     "气压"
    ]
   },
   {
    "label": "外壳破裂",
    "text": "压力足够大时，外壳突然破开。",
    "visual": "flow",
    "value": [
     "气体膨胀",
     "外壳裂口"
    ]
   },
   {
    "label": "淀粉膨胀",
    "text": "热淀粉快速扩展，形成蓬松白色结构。",
    "visual": "timeline",
    "value": [
     "加热",
     "破裂",
     "膨胀"
    ]
   },
   {
    "label": "为什么漏爆",
    "text": "外壳有裂隙时，水汽提前漏掉就可能不爆。",
    "visual": "compare",
    "value": [
     "完整外壳",
     "裂隙外壳"
    ]
   }
  ]
 },
 {
  "id": "nature-015",
  "title": "酸面包为什么又有酸味又有气孔？",
  "category": "厨房科学",
  "style": "warm-paper",
  "source": {
   "title": "普渡大学农业学院：酸面包发酵",
   "url": "https://ag.purdue.edu/news/2026/04/the-science-behind-sourdough.html"
  },
  "beats": [
   {
    "label": "两种味道",
    "text": "酸面包为什么带酸味，却又松软？",
    "visual": "compare",
    "value": [
     "酸味",
     "松软"
    ]
   },
   {
    "label": "天然发酵种",
    "text": "里面通常有酵母和乳酸菌共同活动。",
    "visual": "grid",
    "value": [
     "酵母",
     "乳酸菌"
    ]
   },
   {
    "label": "乳酸菌",
    "text": "乳酸菌代谢产生酸性物质，带来酸味。",
    "visual": "flow",
    "value": [
     "乳酸菌",
     "酸性物质"
    ]
   },
   {
    "label": "酵母",
    "text": "酵母发酵能产生二氧化碳。",
    "visual": "diagram",
    "value": [
     "酵母",
     "气体"
    ]
   },
   {
    "label": "面筋网络",
    "text": "气体留在面团结构中，烘烤形成气孔。",
    "visual": "timeline",
    "value": [
     "发酵",
     "留气",
     "气孔"
    ]
   },
   {
    "label": "答案",
    "text": "微生物伙伴分工，共同塑造面包味道和结构。",
    "visual": "compare",
    "value": [
     "酸味",
     "蓬松"
    ]
   }
  ]
 },
 {
  "id": "nature-016",
  "title": "下过雨的水最后去哪了？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：水循环",
   "url": "https://www.usgs.gov/water-science-school/water-cycle"
  },
  "beats": [
   {
    "label": "一滴雨",
    "text": "雨落地后就永远消失了吗？",
    "visual": "diagram",
    "value": [
     "雨滴",
     "地表"
    ]
   },
   {
    "label": "地表流动",
    "text": "一部分水沿地面进入溪流和河流。",
    "visual": "flow",
    "value": [
     "雨滴",
     "溪流",
     "海洋"
    ]
   },
   {
    "label": "渗入土壤",
    "text": "一部分进入地下，成为土壤水或地下水。",
    "visual": "diagram",
    "value": [
     "土粒",
     "渗透",
     "地下水"
    ]
   },
   {
    "label": "蒸发蒸腾",
    "text": "海洋、陆地和植物还会把水送进空气。",
    "visual": "flow",
    "value": [
     "地表水",
     "水蒸气",
     "空气"
    ]
   },
   {
    "label": "水汽成云",
    "text": "水汽凝结形成云滴，可再次降水。",
    "visual": "timeline",
    "value": [
     "水汽",
     "凝结",
     "降水"
    ]
   },
   {
    "label": "循环不息",
    "text": "储存位置和形态反复变化，水仍在地球上循环。",
    "visual": "orbit",
    "value": [
     "海洋",
     "云",
     "陆地"
    ]
   }
  ]
 },
 {
  "id": "nature-017",
  "title": "眼镜从冷房间出来为什么起雾？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：凝结",
   "url": "https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle"
  },
  "beats": [
   {
    "label": "透明变模糊",
    "text": "走出冷气房，眼镜忽然蒙上一层雾。",
    "visual": "compare",
    "value": [
     "冷镜片",
     "水雾"
    ]
   },
   {
    "label": "周围空气",
    "text": "温暖湿润的空气含有水蒸气。",
    "visual": "diagram",
    "value": [
     "湿空气",
     "水蒸气"
    ]
   },
   {
    "label": "冷镜片",
    "text": "镜片附近的空气被冷却。",
    "visual": "flow",
    "value": [
     "冷镜片",
     "空气降温"
    ]
   },
   {
    "label": "凝结",
    "text": "达到凝结条件时，水蒸气形成微小液滴。",
    "visual": "diagram",
    "value": [
     "水汽",
     "液滴"
    ]
   },
   {
    "label": "散射光线",
    "text": "密集小液滴让原本透明的镜片模糊。",
    "visual": "grid",
    "value": [
     "微小水滴",
     "散射光"
    ]
   },
   {
    "label": "答案",
    "text": "雾不是镜片漏水，是空气中的水变成液滴。",
    "visual": "compare",
    "value": [
     "漏水",
     "凝结"
    ]
   }
  ]
 },
 {
  "id": "nature-018",
  "title": "晒衣服没到沸点，为什么也能变干？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：蒸发",
   "url": "https://www.usgs.gov/water-science-school/science/evaporation-and-water-cycle"
  },
  "beats": [
   {
    "label": "湿衣服",
    "text": "水一定要到一百摄氏度才变成水汽吗？",
    "visual": "diagram",
    "value": [
     "湿衣服",
     "水"
    ]
   },
   {
    "label": "分子运动",
    "text": "液态水的分子不断运动。",
    "visual": "grid",
    "value": [
     "水分子",
     "液体表面"
    ]
   },
   {
    "label": "表面逃逸",
    "text": "一些表面分子有足够能量从液体逸出。",
    "visual": "flow",
    "value": [
     "水分子",
     "水汽"
    ]
   },
   {
    "label": "蒸发发生",
    "text": "这个过程在低于沸点时也能进行。",
    "visual": "compare",
    "value": [
     "蒸发",
     "沸腾"
    ]
   },
   {
    "label": "能量",
    "text": "蒸发需要能量，较高温度通常使它更快。",
    "visual": "chart",
    "value": [
     "低温",
     "较高温"
    ]
   },
   {
    "label": "结果",
    "text": "晒衣服靠的是蒸发，不必让水沸腾。",
    "visual": "flow",
    "value": [
     "蒸发",
     "失去水分",
     "干衣服"
    ]
   }
  ]
 },
 {
  "id": "nature-019",
  "title": "地下水真的都流在地下河里吗？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：地下水流动",
   "url": "https://www.usgs.gov/water-science-school/science/groundwater-flow-and-water-cycle"
  },
  "beats": [
   {
    "label": "地下水想象",
    "text": "地下是不是到处都有巨大的空洞河流？",
    "visual": "diagram",
    "value": [
     "地下河",
     "地下孔隙"
    ]
   },
   {
    "label": "岩土孔隙",
    "text": "大多数地下水储存在岩石和土粒间的空隙。",
    "visual": "grid",
    "value": [
     "土粒",
     "岩石空隙",
     "地下水"
    ]
   },
   {
    "label": "往下渗透",
    "text": "降雨可从地面逐渐渗到地下。",
    "visual": "flow",
    "value": [
     "降雨",
     "渗入",
     "含水层"
    ]
   },
   {
    "label": "缓慢移动",
    "text": "地下水受重力与压力差驱动流动。",
    "visual": "diagram",
    "value": [
     "压力势",
     "地下水流"
    ]
   },
   {
    "label": "重新出地面",
    "text": "部分地下水能补给泉、湿地、溪流和河流。",
    "visual": "flow",
    "value": [
     "含水层",
     "泉",
     "河流"
    ]
   },
   {
    "label": "答案",
    "text": "地下水更多像湿透的海绵，而非巨大地下河。",
    "visual": "compare",
    "value": [
     "巨型河道",
     "湿海绵"
    ]
   }
  ]
 },
 {
  "id": "nature-020",
  "title": "纸巾为什么会自己吸水？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：毛细作用",
   "url": "https://www.usgs.gov/water-science-school/science/capillary-action-and-water"
  },
  "beats": [
   {
    "label": "纸巾接触水",
    "text": "仅把纸巾下端放入水中。",
    "visual": "diagram",
    "value": [
     "水面",
     "纸巾"
    ]
   },
   {
    "label": "水附着纤维",
    "text": "水分子对纸纤维表面存在吸引。",
    "visual": "flow",
    "value": [
     "纤维",
     "附着水"
    ]
   },
   {
    "label": "水分子互连",
    "text": "分子间内聚力拉着邻近的水一起移动。",
    "visual": "grid",
    "value": [
     "水分子",
     "内聚作用"
    ]
   },
   {
    "label": "细小通道",
    "text": "许多窄小孔隙可使水向上移动。",
    "visual": "diagram",
    "value": [
     "孔隙",
     "毛细水"
    ]
   },
   {
    "label": "重力限制",
    "text": "向上的毛细作用受到重力等因素限制。",
    "visual": "compare",
    "value": [
     "毛细作用",
     "重力"
    ]
   },
   {
    "label": "答案",
    "text": "纸巾像由无数细管组成的吸水通道。",
    "visual": "flow",
    "value": [
     "纸纤维",
     "孔隙",
     "吸水"
    ]
   }
  ]
 },
 {
  "id": "nature-021",
  "title": "比水重的回形针，为什么能浮在水面？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：表面张力",
   "url": "https://www.usgs.gov/water-science-school/science/surface-tension-and-water?qt="
  },
  "beats": [
   {
    "label": "看似反常",
    "text": "钢回形针的密度大于水，却可能停在水面。",
    "visual": "compare",
    "value": [
     "回形针",
     "水面"
    ]
   },
   {
    "label": "分子内聚",
    "text": "水分子之间存在互相吸引。",
    "visual": "grid",
    "value": [
     "水分子",
     "吸引"
    ]
   },
   {
    "label": "表面效应",
    "text": "水表面表现出收缩的倾向。",
    "visual": "diagram",
    "value": [
     "水面",
     "界面张力"
    ]
   },
   {
    "label": "小心放置",
    "text": "回形针若不破坏界面，表面张力可提供支撑。",
    "visual": "flow",
    "value": [
     "回形针",
     "支撑力"
    ]
   },
   {
    "label": "破坏界面",
    "text": "若水面支撑被破坏，回形针就可能下沉。",
    "visual": "compare",
    "value": [
     "界面完好",
     "界面破坏"
    ]
   },
   {
    "label": "核心",
    "text": "浮在界面上，和在水中受到浮力并不完全一样。",
    "visual": "diagram",
    "value": [
     "浮力",
     "表面张力"
    ]
   }
  ]
 },
 {
  "id": "nature-022",
  "title": "冰为什么浮在水上？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：水的密度",
   "url": "https://www.usgs.gov/water-science-school/science/water-density"
  },
  "beats": [
   {
    "label": "冰块",
    "text": "同样是水，变成冰为何向上浮？",
    "visual": "compare",
    "value": [
     "液态水",
     "冰块"
    ]
   },
   {
    "label": "结冰结构",
    "text": "水结冰时，分子形成较疏松的排列。",
    "visual": "grid",
    "value": [
     "密集分子",
     "冰晶结构"
    ]
   },
   {
    "label": "体积增加",
    "text": "同样质量的水变成通常的冰后，体积变大。",
    "visual": "diagram",
    "value": [
     "同质量",
     "不同体积"
    ]
   },
   {
    "label": "密度降低",
    "text": "冰的密度约为液态水的九成。",
    "visual": "number",
    "value": {
     "label": "冰密度约占水（%）",
     "number": 90
    }
   },
   {
    "label": "浮力",
    "text": "冰下沉排开的水产生向上的浮力。",
    "visual": "flow",
    "value": [
     "冰块",
     "排开水",
     "浮力"
    ]
   },
   {
    "label": "答案",
    "text": "结冰后的结构使冰的密度小于液态水。",
    "visual": "compare",
    "value": [
     "冰",
     "液态水"
    ]
   }
  ]
 },
 {
  "id": "nature-023",
  "title": "高山水早早沸腾，为什么煮东西反而慢？",
  "category": "地球与水",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：水的性质",
   "url": "https://www.usgs.gov/water-science-school/science/facts-about-water"
  },
  "beats": [
   {
    "label": "山顶厨房",
    "text": "同样的水，为什么山上更早开锅？",
    "visual": "compare",
    "value": [
     "平地",
     "山顶"
    ]
   },
   {
    "label": "气压变化",
    "text": "海拔越高，大气压通常越低。",
    "visual": "chart",
    "value": [
     "海拔低",
     "海拔高"
    ]
   },
   {
    "label": "沸腾条件",
    "text": "水蒸气压达到外界压力时会沸腾。",
    "visual": "diagram",
    "value": [
     "蒸气压",
     "外界气压"
    ]
   },
   {
    "label": "低温沸腾",
    "text": "较低外界压力使水的沸点下降。",
    "visual": "flow",
    "value": [
     "气压降低",
     "沸点下降"
    ]
   },
   {
    "label": "烹饪温度",
    "text": "沸水温度较低，部分食物需要更久才能煮熟。",
    "visual": "timeline",
    "value": [
     "开锅",
     "烹煮",
     "熟食"
    ]
   },
   {
    "label": "反转",
    "text": "看见冒泡不等于水一定有相同的温度。",
    "visual": "compare",
    "value": [
     "沸腾现象",
     "实际温度"
    ]
   }
  ]
 },
 {
  "id": "nature-024",
  "title": "海面明明是水，为什么会出现一排排波浪？",
  "category": "海洋自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家海洋与大气管理局：海浪",
   "url": "https://oceanservice.noaa.gov/facts/wavesinocean.html"
  },
  "beats": [
   {
    "label": "海面起伏",
    "text": "风一吹，原本平静的水面出现波纹。",
    "visual": "diagram",
    "value": [
     "静水",
     "波纹"
    ]
   },
   {
    "label": "风力传递",
    "text": "风将能量传给水面。",
    "visual": "flow",
    "value": [
     "风",
     "海面",
     "能量"
    ]
   },
   {
    "label": "波形增长",
    "text": "持续扰动可形成波峰和波谷。",
    "visual": "chart",
    "value": [
     "波峰",
     "波谷"
    ]
   },
   {
    "label": "向外传播",
    "text": "波动能量能离开原先吹风的区域。",
    "visual": "diagram",
    "value": [
     "波动能量",
     "传播方向"
    ]
   },
   {
    "label": "靠近海岸",
    "text": "海浪进入浅水区时会发生变化。",
    "visual": "flow",
    "value": [
     "深水",
     "浅水",
     "破浪"
    ]
   },
   {
    "label": "核心",
    "text": "海浪传递能量，不代表每滴水都一起远走。",
    "visual": "compare",
    "value": [
     "水颗粒",
     "波的能量"
    ]
   }
  ]
 },
 {
  "id": "nature-025",
  "title": "海洋里的水为什么能流向全球？",
  "category": "海洋自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家海洋与大气管理局：洋流",
   "url": "https://oceanservice.noaa.gov/facts/current.html"
  },
  "beats": [
   {
    "label": "海洋不是静水",
    "text": "海水中也存在长距离运动。",
    "visual": "diagram",
    "value": [
     "海流",
     "海盆"
    ]
   },
   {
    "label": "风驱动",
    "text": "海面风可推动表层海水。",
    "visual": "flow",
    "value": [
     "风",
     "表层海流"
    ]
   },
   {
    "label": "潮汐",
    "text": "海水涨落会产生潮汐流。",
    "visual": "orbit",
    "value": [
     "涨潮",
     "落潮",
     "潮流"
    ]
   },
   {
    "label": "密度差",
    "text": "温度与盐度差异能驱动环流。",
    "visual": "compare",
    "value": [
     "温度差",
     "盐度差"
    ]
   },
   {
    "label": "输送热量",
    "text": "洋流把热量在不同地区之间重新分配。",
    "visual": "flow",
    "value": [
     "赤道",
     "高纬海域"
    ]
   },
   {
    "label": "核心",
    "text": "风、潮汐与海水密度共同驱动运动。",
    "visual": "grid",
    "value": [
     "风",
     "潮汐",
     "密度"
    ]
   }
  ]
 },
 {
  "id": "nature-026",
  "title": "海水吸收二氧化碳，为什么贝壳会受影响？",
  "category": "海洋自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家海洋与大气管理局：海洋酸化",
   "url": "https://oceanservice.noaa.gov/facts/acidification.html"
  },
  "beats": [
   {
    "label": "看不见的变化",
    "text": "海洋吸收空气中的部分二氧化碳。",
    "visual": "flow",
    "value": [
     "空气二氧化碳",
     "海面"
    ]
   },
   {
    "label": "化学反应",
    "text": "二氧化碳进入海水后发生一系列反应。",
    "visual": "diagram",
    "value": [
     "溶解碳",
     "水"
    ]
   },
   {
    "label": "酸化趋势",
    "text": "氢离子增加，pH 降低。",
    "visual": "chart",
    "value": [
     "pH降低",
     "氢离子增加"
    ]
   },
   {
    "label": "原料变化",
    "text": "可利用的碳酸根离子相对减少。",
    "visual": "grid",
    "value": [
     "碳酸根",
     "钙离子"
    ]
   },
   {
    "label": "贝壳难题",
    "text": "珊瑚和部分贝类构建碳酸钙结构会更困难。",
    "visual": "diagram",
    "value": [
     "贝壳",
     "珊瑚骨骼"
    ]
   },
   {
    "label": "结论",
    "text": "空气化学变化，也能影响海洋生物的结构。",
    "visual": "compare",
    "value": [
     "空气化学",
     "海洋生物"
    ]
   }
  ]
 },
 {
  "id": "nature-027",
  "title": "珊瑚为什么会突然失去颜色？",
  "category": "海洋自然",
  "style": "botanic",
  "source": {
   "title": "美国国家海洋与大气管理局：珊瑚白化",
   "url": "https://oceanservice.noaa.gov/facts/coral_bleach.html"
  },
  "beats": [
   {
    "label": "彩色珊瑚",
    "text": "珊瑚的颜色为什么会在短时间褪去？",
    "visual": "compare",
    "value": [
     "彩色珊瑚",
     "白化珊瑚"
    ]
   },
   {
    "label": "共生藻",
    "text": "彩色组织中常有提供营养的共生藻。",
    "visual": "diagram",
    "value": [
     "共生藻",
     "珊瑚组织"
    ]
   },
   {
    "label": "环境压力",
    "text": "海水过热等压力可能扰乱这种共生。",
    "visual": "chart",
    "value": [
     "正常温度",
     "热压力"
    ]
   },
   {
    "label": "藻类离开",
    "text": "共生藻减少，珊瑚露出白色外观。",
    "visual": "timeline",
    "value": [
     "共生",
     "受压",
     "藻减少"
    ]
   },
   {
    "label": "还可能恢复",
    "text": "白化不等于立即死亡，条件改善有时可恢复。",
    "visual": "compare",
    "value": [
     "恢复环境",
     "持续压力"
    ]
   },
   {
    "label": "答案",
    "text": "白化是共生关系遭到压力的警讯。",
    "visual": "flow",
    "value": [
     "共生失衡",
     "颜色改变"
    ]
   }
  ]
 },
 {
  "id": "nature-028",
  "title": "珊瑚到底是动物还是植物？",
  "category": "海洋自然",
  "style": "botanic",
  "source": {
   "title": "美国国家海洋与大气管理局：珊瑚是什么",
   "url": "https://oceanservice.noaa.gov/facts/coral.html"
  },
  "beats": [
   {
    "label": "像一棵小树",
    "text": "海底的珊瑚看起来像树枝。",
    "visual": "compare",
    "value": [
     "树枝",
     "珊瑚"
    ]
   },
   {
    "label": "微小个体",
    "text": "珊瑚由许多珊瑚虫或单独个体组成。",
    "visual": "grid",
    "value": [
     "珊瑚虫",
     "群体"
    ]
   },
   {
    "label": "动物特征",
    "text": "珊瑚虫有触手，可捕获食物。",
    "visual": "diagram",
    "value": [
     "触手",
     "猎物"
    ]
   },
   {
    "label": "共生植物伙伴",
    "text": "许多珊瑚体内还有能光合作用的共生藻。",
    "visual": "flow",
    "value": [
     "共生藻",
     "能量",
     "珊瑚"
    ]
   },
   {
    "label": "珊瑚礁",
    "text": "造礁石珊瑚不断形成钙质骨骼结构。",
    "visual": "timeline",
    "value": [
     "珊瑚虫",
     "钙质骨骼",
     "礁"
    ]
   },
   {
    "label": "答案",
    "text": "珊瑚本身是动物，不是海底植物。",
    "visual": "compare",
    "value": [
     "植物",
     "动物"
    ]
   }
  ]
 },
 {
  "id": "nature-029",
  "title": "为什么红树林的根像露在外面的支架？",
  "category": "海洋自然",
  "style": "botanic",
  "source": {
   "title": "美国国家海洋与大气管理局：红树林",
   "url": "https://oceanservice.noaa.gov/facts/mangroves.html"
  },
  "beats": [
   {
    "label": "潮间带森林",
    "text": "你见过大树像站在水面上的支架吗？",
    "visual": "diagram",
    "value": [
     "树干",
     "支柱根"
    ]
   },
   {
    "label": "一天两种环境",
    "text": "海潮涨落，泥地可能反复被水覆盖。",
    "visual": "timeline",
    "value": [
     "低潮",
     "高潮",
     "低潮"
    ]
   },
   {
    "label": "低氧泥土",
    "text": "许多红树林生长在氧气较少的泥质环境。",
    "visual": "compare",
    "value": [
     "含氧较多",
     "低氧泥土"
    ]
   },
   {
    "label": "复杂根系",
    "text": "支柱根等结构可帮助部分树种适应潮间带。",
    "visual": "diagram",
    "value": [
     "支柱根",
     "泥土"
    ]
   },
   {
    "label": "有了庇护",
    "text": "错综根系还能为鱼类等生物提供藏身地。",
    "visual": "grid",
    "value": [
     "根系",
     "幼鱼",
     "甲壳动物"
    ]
   },
   {
    "label": "核心",
    "text": "这些根不只是支撑，也是潮间带生活的适应。",
    "visual": "flow",
    "value": [
     "根系",
     "支撑",
     "潮间环境"
    ]
   }
  ]
 },
 {
  "id": "nature-030",
  "title": "海里的生物为什么能自己发光？",
  "category": "海洋自然",
  "style": "orbit",
  "source": {
   "title": "美国国家海洋与大气管理局：生物发光",
   "url": "https://oceanservice.noaa.gov/facts/biolum.html?lv=true"
  },
  "beats": [
   {
    "label": "深海黑暗",
    "text": "没人打开灯，海里却有生物发出光。",
    "visual": "diagram",
    "value": [
     "发光生物",
     "深海"
    ]
   },
   {
    "label": "化学反应",
    "text": "生物可以利用体内化学反应产生光。",
    "visual": "flow",
    "value": [
     "化学反应",
     "光"
    ]
   },
   {
    "label": "不同用途",
    "text": "发光能帮助部分生物引诱或发现猎物。",
    "visual": "diagram",
    "value": [
     "猎物",
     "发光诱饵"
    ]
   },
   {
    "label": "防御",
    "text": "也可能用来躲避捕食者或传递警告。",
    "visual": "compare",
    "value": [
     "捕食者",
     "发光防御"
    ]
   },
   {
    "label": "交流",
    "text": "有些生物利用光传递同类之间的信号。",
    "visual": "grid",
    "value": [
     "同类",
     "光信号"
    ]
   },
   {
    "label": "答案",
    "text": "这种生物发光是在体内制造光，不是反射阳光。",
    "visual": "diagram",
    "value": [
     "体内发光",
     "光的反射"
    ]
   }
  ]
 },
 {
  "id": "nature-031",
  "title": "海边的白色泡沫是怎么来的？",
  "category": "海洋自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家海洋与大气管理局：海洋泡沫",
   "url": "https://oceanservice.noaa.gov/facts/seafoam.html?trk=public_post_comment-text"
  },
  "beats": [
   {
    "label": "白色浪花",
    "text": "海浪退去，留下一团团白色泡沫。",
    "visual": "diagram",
    "value": [
     "泡沫团",
     "海浪"
    ]
   },
   {
    "label": "隐藏颗粒",
    "text": "海水里有各种溶解物质和有机物。",
    "visual": "grid",
    "value": [
     "有机物",
     "海水"
    ]
   },
   {
    "label": "风和水",
    "text": "风浪搅动海水，把空气卷进混合物中。",
    "visual": "flow",
    "value": [
     "风浪",
     "空气",
     "白沫"
    ]
   },
   {
    "label": "泡壁",
    "text": "某些物质能帮助气泡维持更稳定的薄膜。",
    "visual": "diagram",
    "value": [
     "气泡膜",
     "空气"
    ]
   },
   {
    "label": "聚集",
    "text": "大量气泡在浪花和海岸附近聚集。",
    "visual": "timeline",
    "value": [
     "气泡形成",
     "聚集",
     "消散"
    ]
   },
   {
    "label": "答案",
    "text": "白沫来自空气、水和海洋有机物的共同作用。",
    "visual": "compare",
    "value": [
     "空气",
     "水",
     "有机物"
    ]
   }
  ]
 },
 {
  "id": "nature-032",
  "title": "为什么有些日子的海水涨得特别高？",
  "category": "海洋自然",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：潮汐",
   "url": "https://science.nasa.gov/moon/tides/"
  },
  "beats": [
   {
    "label": "看海水涨落",
    "text": "不同日子的潮差不一样。",
    "visual": "chart",
    "value": [
     "小潮差",
     "大潮差"
    ]
   },
   {
    "label": "月球引力",
    "text": "月球的引力差异是地球潮汐的重要来源。",
    "visual": "orbit",
    "value": [
     "月球",
     "地球"
    ]
   },
   {
    "label": "太阳也参与",
    "text": "太阳也会对地球海水产生潮汐作用。",
    "visual": "orbit",
    "value": [
     "太阳",
     "月球",
     "地球"
    ]
   },
   {
    "label": "方向相近",
    "text": "新月和满月附近，两者潮汐作用容易增强。",
    "visual": "diagram",
    "value": [
     "新月",
     "满月"
    ]
   },
   {
    "label": "方向近直角",
    "text": "上下弦月附近，两者作用可部分抵消。",
    "visual": "compare",
    "value": [
     "上下弦月",
     "新满月"
    ]
   },
   {
    "label": "核心",
    "text": "海潮大小还受到天体相对位置与当地海岸条件影响。",
    "visual": "flow",
    "value": [
     "天体位置",
     "海岸",
     "潮差"
    ]
   }
  ]
 },
 {
  "id": "nature-033",
  "title": "天空为什么是蓝色，傍晚却会变红？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "NASA Space Place：蓝色天空",
   "url": "https://spaceplace.nasa.gov/blue-sky/en/"
  },
  "beats": [
   {
    "label": "两种天空",
    "text": "白天蓝，落日附近常呈橙红。",
    "visual": "compare",
    "value": [
     "蓝天",
     "红色日落"
    ]
   },
   {
    "label": "太阳白光",
    "text": "白光包含不同波长的可见光。",
    "visual": "diagram",
    "value": [
     "太阳白光",
     "可见光"
    ]
   },
   {
    "label": "空气分子",
    "text": "空气使蓝色等较短波长光更容易被散射。",
    "visual": "flow",
    "value": [
     "蓝色光",
     "空气分子",
     "散射"
    ]
   },
   {
    "label": "白天",
    "text": "来自各方向的散射光让天空显蓝。",
    "visual": "diagram",
    "value": [
     "阳光",
     "蓝色散射光"
    ]
   },
   {
    "label": "日落",
    "text": "斜射光经过较长大气路径，剩余红黄光更明显。",
    "visual": "compare",
    "value": [
     "较短路径",
     "较长路径"
    ]
   },
   {
    "label": "答案",
    "text": "同一束太阳光，经过不同路径就出现不同颜色。",
    "visual": "flow",
    "value": [
     "大气路径",
     "颜色"
    ]
   }
  ]
 },
 {
  "id": "nature-034",
  "title": "夏天真的因为地球离太阳更近吗？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：地球事实",
   "url": "https://science.nasa.gov/earth/facts/"
  },
  "beats": [
   {
    "label": "猜猜夏天",
    "text": "是离太阳更近导致的夏天吗？",
    "visual": "compare",
    "value": [
     "靠近太阳",
     "地轴倾斜"
    ]
   },
   {
    "label": "地球倾斜",
    "text": "地球自转轴相对公转平面法线倾斜约23.4度。",
    "visual": "number",
    "value": {
     "label": "地轴倾角（°）",
     "number": 23.4
    }
   },
   {
    "label": "北半球夏天",
    "text": "北半球朝向太阳时，阳光更直、白昼较长。",
    "visual": "diagram",
    "value": [
     "北半球",
     "直射阳光"
    ]
   },
   {
    "label": "另一半球",
    "text": "此时南半球反而处于冬季。",
    "visual": "compare",
    "value": [
     "北半球夏季",
     "南半球冬季"
    ]
   },
   {
    "label": "公转",
    "text": "地球绕太阳运行，倾斜方向的效果一年变化。",
    "visual": "orbit",
    "value": [
     "春",
     "夏",
     "秋",
     "冬"
    ]
   },
   {
    "label": "结论",
    "text": "四季主要由地轴倾斜造成，而非距离变化。",
    "visual": "flow",
    "value": [
     "地轴倾斜",
     "季节"
    ]
   }
  ]
 },
 {
  "id": "nature-035",
  "title": "月亮为什么从弯镰变成圆盘？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：月球事实",
   "url": "https://science.nasa.gov/moon/facts/"
  },
  "beats": [
   {
    "label": "月亮形状",
    "text": "月球真的在一个月里不断改变形状吗？",
    "visual": "compare",
    "value": [
     "弯月",
     "满月"
    ]
   },
   {
    "label": "太阳照明",
    "text": "通常月球有一半被太阳照亮。",
    "visual": "diagram",
    "value": [
     "太阳光",
     "半明半暗月球"
    ]
   },
   {
    "label": "位置改变",
    "text": "月球绕地球运动，我们看见亮面的比例改变。",
    "visual": "orbit",
    "value": [
     "地球",
     "月球",
     "不同位置"
    ]
   },
   {
    "label": "不同相位",
    "text": "看到较少亮面就是弯月，接近全亮时是满月。",
    "visual": "compare",
    "value": [
     "新月",
     "弯月",
     "满月"
    ]
   },
   {
    "label": "一轮变化",
    "text": "日月相对位置变化使月相不断循环。",
    "visual": "timeline",
    "value": [
     "月相开始",
     "变化",
     "循环"
    ]
   },
   {
    "label": "答案",
    "text": "月相改变的是我们看到的亮面，不是月球本体。",
    "visual": "diagram",
    "value": [
     "月球形状",
     "可见亮面"
    ]
   }
  ]
 },
 {
  "id": "nature-036",
  "title": "为什么不是每个新月都有日食？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：日食与几何",
   "url": "https://science.nasa.gov/eclipses/geometry/"
  },
  "beats": [
   {
    "label": "新月的疑问",
    "text": "新月时月球在太阳方向，为什么并非每次遮住太阳？",
    "visual": "compare",
    "value": [
     "新月",
     "日食"
    ]
   },
   {
    "label": "绕地轨道",
    "text": "月球绕地球的轨道平面略微倾斜。",
    "visual": "diagram",
    "value": [
     "地球公转面",
     "月球轨道"
    ]
   },
   {
    "label": "倾角",
    "text": "与地球公转平面约有五度夹角。",
    "visual": "number",
    "value": {
     "label": "轨道夹角（°）",
     "number": 5
    }
   },
   {
    "label": "阴影错过",
    "text": "大多数新月时，月球阴影从地球上方或下方经过。",
    "visual": "orbit",
    "value": [
     "地球",
     "月球阴影",
     "错过"
    ]
   },
   {
    "label": "特殊对齐",
    "text": "月球在合适位置经过轨道平面交点，才有日食机会。",
    "visual": "diagram",
    "value": [
     "太阳",
     "月球",
     "地球"
    ]
   },
   {
    "label": "结论",
    "text": "新月是条件之一，精确对齐也必不可少。",
    "visual": "flow",
    "value": [
     "新月",
     "轨道对齐",
     "日食"
    ]
   }
  ]
 },
 {
  "id": "nature-037",
  "title": "太阳到底比地球大多少？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：太阳事实",
   "url": "https://science.nasa.gov/sun/facts/"
  },
  "beats": [
   {
    "label": "一颗地球",
    "text": "把地球画成一个小圆点。",
    "visual": "diagram",
    "value": [
     "地球"
    ]
   },
   {
    "label": "太阳登场",
    "text": "太阳的直径远大于地球。",
    "visual": "compare",
    "value": [
     "太阳",
     "地球"
    ]
   },
   {
    "label": "体积比较",
    "text": "约130万个地球的体积才相当于太阳。",
    "visual": "number",
    "value": {
     "label": "体积比",
     "number": 1300000
    }
   },
   {
    "label": "质量对比",
    "text": "太阳质量相当于超过33万个地球。",
    "visual": "number",
    "value": {
     "label": "质量比",
     "number": 330000
    }
   },
   {
    "label": "引力作用",
    "text": "它强大的引力维系太阳系的众多天体轨道。",
    "visual": "orbit",
    "value": [
     "太阳",
     "行星"
    ]
   },
   {
    "label": "答案",
    "text": "大小和质量的比值不同，因为平均密度也不同。",
    "visual": "compare",
    "value": [
     "体积",
     "质量",
     "密度"
    ]
   }
  ]
 },
 {
  "id": "nature-038",
  "title": "最靠近太阳的水星，为什么不是最热的行星？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：水星事实",
   "url": "https://science.nasa.gov/mercury/facts/"
  },
  "beats": [
   {
    "label": "直觉选择",
    "text": "距离太阳最近的是水星。",
    "visual": "orbit",
    "value": [
     "太阳",
     "水星"
    ]
   },
   {
    "label": "水星环境",
    "text": "它的大气极稀薄，难以保留热量。",
    "visual": "diagram",
    "value": [
     "水星",
     "稀薄大气"
    ]
   },
   {
    "label": "真正最热",
    "text": "金星才是太阳系最热的主要行星。",
    "visual": "compare",
    "value": [
     "水星",
     "金星"
    ]
   },
   {
    "label": "厚大气",
    "text": "金星浓厚的大气层造成强烈温室效应。",
    "visual": "flow",
    "value": [
     "金星浓厚大气",
     "温室效应"
    ]
   },
   {
    "label": "对比",
    "text": "太阳辐射与大气保温共同影响表面温度。",
    "visual": "chart",
    "value": [
     "水星",
     "金星"
    ]
   },
   {
    "label": "反转",
    "text": "离太阳最近，不一定等于最热。",
    "visual": "compare",
    "value": [
     "距离",
     "温度"
    ]
   }
  ]
 },
 {
  "id": "nature-039",
  "title": "土星的光环到底是一个实心圆盘吗？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：土星事实",
   "url": "https://science.nasa.gov/saturn/facts/"
  },
  "beats": [
   {
    "label": "遥远圆环",
    "text": "从远处看，土星四周像有一个巨大圆盘。",
    "visual": "orbit",
    "value": [
     "土星",
     "光环"
    ]
   },
   {
    "label": "放大观察",
    "text": "光环并非连成整体的实心盘。",
    "visual": "diagram",
    "value": [
     "环带",
     "散粒"
    ]
   },
   {
    "label": "环的成员",
    "text": "它包含许多主要由冰及岩石物质组成的颗粒。",
    "visual": "grid",
    "value": [
     "冰颗粒",
     "岩石颗粒"
    ]
   },
   {
    "label": "各自环绕",
    "text": "颗粒在土星引力作用下绕行。",
    "visual": "orbit",
    "value": [
     "土星",
     "颗粒轨道"
    ]
   },
   {
    "label": "不同环带",
    "text": "环内还可见不同环带与间隙。",
    "visual": "diagram",
    "value": [
     "环带",
     "间隙"
    ]
   },
   {
    "label": "答案",
    "text": "土星光环是无数小物体组成的宏大结构。",
    "visual": "compare",
    "value": [
     "实心盘",
     "颗粒群"
    ]
   }
  ]
 },
 {
  "id": "nature-040",
  "title": "人类只凭轨道偏差，怎么找到一颗新行星？",
  "category": "天文与天空",
  "style": "orbit",
  "source": {
   "title": "美国国家航空航天局：海王星事实",
   "url": "https://science.nasa.gov/neptune/neptune-facts/"
  },
  "beats": [
   {
    "label": "异常轨道",
    "text": "天王星的运动与当时预测存在差异。",
    "visual": "orbit",
    "value": [
     "木星",
     "天王星",
     "轨道偏差"
    ]
   },
   {
    "label": "引力假设",
    "text": "附近可能存在一颗尚未发现的行星。",
    "visual": "diagram",
    "value": [
     "未知天体",
     "引力扰动"
    ]
   },
   {
    "label": "反推位置",
    "text": "科学家用数学推算未知天体可能所在的区域。",
    "visual": "flow",
    "value": [
     "观测误差",
     "数学预测",
     "位置"
    ]
   },
   {
    "label": "观察验证",
    "text": "1846年，望远镜观测确认了海王星。",
    "visual": "number",
    "value": {
     "label": "确认海王星年份",
     "number": 1846
    }
   },
   {
    "label": "从误差出发",
    "text": "对已有模型的偏差，成为寻找新事实的线索。",
    "visual": "chart",
    "value": [
     "预测值",
     "观测偏差"
    ]
   },
   {
    "label": "结论",
    "text": "数学预测让人类知道该把望远镜指向何处。",
    "visual": "diagram",
    "value": [
     "计算位置",
     "望远镜观测"
    ]
   }
  ]
 },
 {
  "id": "world-001",
  "title": "长城为什么顺着山脊走",
  "category": "交通建筑",
  "style": "ink",
  "source": {
   "title": "联合国教科文组织：长城",
   "url": "https://whc.unesco.org/en/list/438/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "为什么这道古老城墙会顺着山势蜿蜒？",
    "visual": "diagram",
    "value": [
     "山脊",
     "城墙",
     "山谷"
    ]
   },
   {
    "label": "事例",
    "text": "明长城有多处随北方山地起伏，与周围地形相结合。",
    "visual": "diagram",
    "value": [
     "山地",
     "明长城"
    ]
   },
   {
    "label": "背景",
    "text": "不同时代、地段采用多种材料，例如西汉夯土和明代砖石。",
    "visual": "grid",
    "value": [
     "夯土",
     "砖石",
     "建筑环境"
    ]
   },
   {
    "label": "机制",
    "text": "依地形组织墙体与关隘、城楼，构成连续而多样的建筑体系。",
    "visual": "flow",
    "value": [
     "地形",
     "墙体",
     "关隘"
    ]
   },
   {
    "label": "数字",
    "text": "各时期长城遗存线路合计超过2万公里。",
    "visual": "number",
    "value": {
     "label": "总长度超过（公里）",
     "number": 20000
    }
   },
   {
    "label": "结论",
    "text": "长城并非一条笔直的墙，而是长期融入地形的建筑群。",
    "visual": "compare",
    "value": [
     "直线构想",
     "实际地形"
    ]
   }
  ]
 },
 {
  "id": "world-002",
  "title": "威尼斯为什么建在水上",
  "category": "历史地理",
  "style": "blueprint",
  "source": {
   "title": "威尼斯官方旅游门户：城市历史与木桩地基",
   "url": "https://www.veneziaunica.it/en/about-venezia"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "看似漂浮在海面上的城市，靠什么站稳？",
    "visual": "diagram",
    "value": [
     "潟湖",
     "小岛",
     "建筑"
    ]
   },
   {
    "label": "事例",
    "text": "许多威尼斯建筑使用打入土层的木桩作为地基的一部分。",
    "visual": "diagram",
    "value": [
     "石建筑",
     "木桩",
     "土层"
    ]
   },
   {
    "label": "背景",
    "text": "在潟湖环境中，建筑者需要适应松软地层与水道。",
    "visual": "compare",
    "value": [
     "普通干地",
     "潟湖小岛"
    ]
   },
   {
    "label": "机制",
    "text": "成排木桩和上部平台共同将建筑荷载传给土层，不是浮在水面。",
    "visual": "flow",
    "value": [
     "建筑重量",
     "平台",
     "地基"
    ]
   },
   {
    "label": "布局",
    "text": "小岛之间分布运河和桥梁，水道融入城市日常交通。",
    "visual": "grid",
    "value": [
     "岛屿",
     "运河",
     "桥梁"
    ]
   },
   {
    "label": "结论",
    "text": "威尼斯并非没有地基，而是以特殊地基适应水陆环境。",
    "visual": "compare",
    "value": [
     "漂浮",
     "地基支撑"
    ]
   }
  ]
 },
 {
  "id": "world-003",
  "title": "罗马高架水渠桥如何跨谷送水",
  "category": "交通建筑",
  "style": "warm-paper",
  "source": {
   "title": "加德桥官方遗址：古罗马水渠",
   "url": "https://pontdugard.fr/en/discover/monument"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "没有现代水泵，水如何跨过山谷？",
    "visual": "diagram",
    "value": [
     "山谷",
     "水渠"
    ]
   },
   {
    "label": "事例",
    "text": "法国南部加德桥由三层拱组成，上层引水渠通往尼姆。",
    "visual": "diagram",
    "value": [
     "多层拱桥",
     "上部水道"
    ]
   },
   {
    "label": "背景",
    "text": "整个古水渠约50公里，以重力让泉水沿细微坡度流动。",
    "visual": "timeline",
    "value": [
     "泉水",
     "水渠",
     "城市"
    ]
   },
   {
    "label": "机制",
    "text": "石拱将荷载传到桥墩，抬高水道以维持连续坡降。",
    "visual": "flow",
    "value": [
     "水道",
     "拱",
     "桥墩"
    ]
   },
   {
    "label": "数字",
    "text": "加德桥高约49米。",
    "visual": "number",
    "value": {
     "label": "桥高（米）",
     "number": 49
    }
   },
   {
    "label": "结论",
    "text": "桥是水道的支架，流动的动力是重力与高度差。",
    "visual": "compare",
    "value": [
     "桥梁结构",
     "重力输水"
    ]
   }
  ]
 },
 {
  "id": "world-004",
  "title": "马丘比丘为什么建在云端山脊",
  "category": "文明",
  "style": "magazine",
  "source": {
   "title": "联合国教科文组织：马丘比丘历史保护区",
   "url": "https://whc.unesco.org/en/list/274/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "印加城市如何在陡峭山脊上形成？",
    "visual": "diagram",
    "value": [
     "安第斯山脊",
     "城址"
    ]
   },
   {
    "label": "事例",
    "text": "马丘比丘的上、下部分由广场分隔，并设有石梯田。",
    "visual": "grid",
    "value": [
     "居住区",
     "广场",
     "农业区"
    ]
   },
   {
    "label": "背景",
    "text": "遗址处在安第斯山脉东侧的山地森林中。",
    "visual": "diagram",
    "value": [
     "山脉",
     "森林",
     "山脊"
    ]
   },
   {
    "label": "机制",
    "text": "巨大的墙、梯田与坡道结合山势，把不同功能空间布置在陡坡中。",
    "visual": "flow",
    "value": [
     "斜坡",
     "平台",
     "建筑"
    ]
   },
   {
    "label": "数字",
    "text": "遗址海拔约2430米。",
    "visual": "number",
    "value": {
     "label": "海拔（米）",
     "number": 2430
    }
   },
   {
    "label": "结论",
    "text": "遗址反映了印加人与山地环境结合的建筑成就。",
    "visual": "compare",
    "value": [
     "自然山势",
     "人工布局"
    ]
   }
  ]
 },
 {
  "id": "world-005",
  "title": "泰姬陵的对称美学",
  "category": "文明",
  "style": "warm-paper",
  "source": {
   "title": "联合国教科文组织：泰姬陵",
   "url": "https://whc.unesco.org/en/list/252/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "为什么泰姬陵从正面看让人感觉格外平衡？",
    "visual": "compare",
    "value": [
     "左半构图",
     "右半构图"
    ]
   },
   {
    "label": "事例",
    "text": "陵墓主体位于主要视觉轴线上，其他建筑和花园配合整体布局。",
    "visual": "diagram",
    "value": [
     "花园",
     "中轴",
     "陵墓"
    ]
   },
   {
    "label": "背景",
    "text": "白色大理石陵墓建于17世纪的阿格拉。",
    "visual": "timeline",
    "value": [
     "莫卧儿时期",
     "建筑"
    ]
   },
   {
    "label": "机制",
    "text": "多处构造沿中央轴线近似镜像，但陵墓内部并非处处完全对称。",
    "visual": "compare",
    "value": [
     "主体对称",
     "内部例外"
    ]
   },
   {
    "label": "数字",
    "text": "陵墓平台的四角各有一座独立尖塔。",
    "visual": "number",
    "value": {
     "label": "尖塔数量",
     "number": 4
    }
   },
   {
    "label": "结论",
    "text": "对称是这处建筑群整体秩序的重要组成部分。",
    "visual": "grid",
    "value": [
     "中轴",
     "成对构造",
     "中央圆顶"
    ]
   }
  ]
 },
 {
  "id": "world-006",
  "title": "悉尼歌剧院的壳顶从哪来",
  "category": "交通建筑",
  "style": "blueprint",
  "source": {
   "title": "悉尼歌剧院官方：球面几何解决方案",
   "url": "https://www.sydneyoperahouse.com/our-story/the-spherical-solution"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "像张开的帆，实际设计却来自同一球面。",
    "visual": "diagram",
    "value": [
     "帆形",
     "球面"
    ]
   },
   {
    "label": "事例",
    "text": "悉尼歌剧院的壳顶外形各不相同，却能用同一球面几何描述。",
    "visual": "compare",
    "value": [
     "壳片A",
     "壳片B",
     "球面"
    ]
   },
   {
    "label": "背景",
    "text": "伍重团队曾探索抛物面、椭球面，最后确定球面方案。",
    "visual": "timeline",
    "value": [
     "抛物面",
     "椭球面",
     "球面"
    ]
   },
   {
    "label": "机制",
    "text": "利用同一球面的重复曲率，帮助统一预制构件与施工设计。",
    "visual": "flow",
    "value": [
     "球面几何",
     "统一曲率",
     "预制拼装"
    ]
   },
   {
    "label": "数字",
    "text": "1958至1962年间，团队推进屋顶几何设计迭代。",
    "visual": "number",
    "value": {
     "label": "设计迭代至（年）",
     "number": 1962
    }
   },
   {
    "label": "结论",
    "text": "看似自由的曲线背后，是可重复使用的几何规律。",
    "visual": "compare",
    "value": [
     "自由外形",
     "统一几何"
    ]
   }
  ]
 },
 {
  "id": "world-007",
  "title": "佩特拉的红岩城与水",
  "category": "文明",
  "style": "ink",
  "source": {
   "title": "联合国教科文组织：佩特拉古城及水管理",
   "url": "https://whc.unesco.org/en/list/326/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "要让沙漠古城繁荣，首先得解决水从哪里来。",
    "visual": "diagram",
    "value": [
     "红岩峡谷",
     "季节降雨"
    ]
   },
   {
    "label": "事例",
    "text": "纳巴泰人的佩特拉部分建筑直接雕凿于红色砂岩。",
    "visual": "diagram",
    "value": [
     "岩壁",
     "雕凿立面"
    ]
   },
   {
    "label": "背景",
    "text": "它位于古代多个地区相通的商贸路线交汇处。",
    "visual": "flow",
    "value": [
     "阿拉伯",
     "埃及",
     "叙利亚-腓尼基"
    ]
   },
   {
    "label": "机制",
    "text": "引水渠、隧道、分流坝与水池配合利用和保存季节性雨水。",
    "visual": "flow",
    "value": [
     "降水",
     "分流",
     "蓄水"
    ]
   },
   {
    "label": "布局",
    "text": "蓄水设施并非单一水井，而是由蓄水池、水库和渠网构成。",
    "visual": "grid",
    "value": [
     "分流坝",
     "水渠",
     "水池",
     "水库"
    ]
   },
   {
    "label": "结论",
    "text": "红岩城的长期发展离不开复杂的供水与储水体系。",
    "visual": "compare",
    "value": [
     "干旱环境",
     "工程适应"
    ]
   }
  ]
 },
 {
  "id": "world-008",
  "title": "故宫与北京中轴线如何组织城市",
  "category": "文明",
  "style": "magazine",
  "source": {
   "title": "联合国教科文组织：北京中轴线",
   "url": "https://whc.unesco.org/en/list/1714/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "北京老城有一条持续发展数百年的南北轴线。",
    "visual": "diagram",
    "value": [
     "南",
     "中轴",
     "北"
    ]
   },
   {
    "label": "事例",
    "text": "永定门、正阳门、故宫、景山至钟鼓楼形成轴线上的主要节点。",
    "visual": "timeline",
    "value": [
     "永定门",
     "故宫",
     "景山",
     "钟鼓楼"
    ]
   },
   {
    "label": "背景",
    "text": "中轴线起源于元代，明清时期继续建设发展。",
    "visual": "timeline",
    "value": [
     "元代",
     "明代",
     "清代"
    ]
   },
   {
    "label": "机制",
    "text": "主要建筑及轴线两侧的祭祀空间共同体现平衡与城市秩序。",
    "visual": "grid",
    "value": [
     "中央建筑",
     "东侧空间",
     "西侧空间"
    ]
   },
   {
    "label": "布局",
    "text": "故宫处于古城中轴线的核心区域，许多轴线建筑彼此呼应。",
    "visual": "diagram",
    "value": [
     "故宫",
     "轴线",
     "城市布局"
    ]
   },
   {
    "label": "结论",
    "text": "轴线并非要求所有建筑落在一条线上，而是组织空间的原则。",
    "visual": "compare",
    "value": [
     "单线",
     "均衡布局"
    ]
   }
  ]
 },
 {
  "id": "world-009",
  "title": "撒哈拉为什么能形成大片沙漠",
  "category": "地理现象",
  "style": "warm-paper",
  "source": {
   "title": "美国国家气象局：大气环流与沙漠分布",
   "url": "https://www.weather.gov/media/gyx/NEWSLETTERS/CoastalFront2011Winter.pdf#page=4"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "为什么全球许多广阔沙漠都出现在相近纬度？",
    "visual": "orbit",
    "value": [
     "赤道",
     "副热带",
     "沙漠带"
    ]
   },
   {
    "label": "事例",
    "text": "撒哈拉是北非一片广阔的干旱区。",
    "visual": "diagram",
    "value": [
     "北非",
     "撒哈拉"
    ]
   },
   {
    "label": "背景",
    "text": "在哈德莱环流的副热带下沉区域，云雨形成往往受抑制。",
    "visual": "diagram",
    "value": [
     "赤道上升",
     "副热带下沉"
    ]
   },
   {
    "label": "机制",
    "text": "空气下沉时压缩变暖，相对湿度常下降。",
    "visual": "flow",
    "value": [
     "下沉",
     "变暖",
     "降水受抑"
    ]
   },
   {
    "label": "数字",
    "text": "全球大范围下沉气流常出现在南北纬约30度附近。",
    "visual": "number",
    "value": {
     "label": "典型副热带纬度（°）",
     "number": 30
    }
   },
   {
    "label": "结论",
    "text": "撒哈拉的干旱与全球环流密切相关，也受其他地理因素影响。",
    "visual": "compare",
    "value": [
     "单一局部天气",
     "长期环流"
    ]
   }
  ]
 },
 {
  "id": "world-010",
  "title": "冰川如何刻出U形谷",
  "category": "地理现象",
  "style": "blueprint",
  "source": {
   "title": "美国国家公园管理局：冰川塑造地形",
   "url": "https://www.nps.gov/articles/howglacierchangethelandscape.htm"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "许多河流谷地像V，有些冰川谷地却像U。",
    "visual": "compare",
    "value": [
     "河流V形谷",
     "冰川U形谷"
    ]
   },
   {
    "label": "事例",
    "text": "冰川退去后，常可留下宽谷底和较陡两侧的谷形。",
    "visual": "diagram",
    "value": [
     "原冰川",
     "宽谷",
     "谷壁"
    ]
   },
   {
    "label": "背景",
    "text": "流动的冰川可携带碎石，从下面及周围侵蚀岩石。",
    "visual": "flow",
    "value": [
     "冰体",
     "碎石",
     "岩床"
    ]
   },
   {
    "label": "机制",
    "text": "磨蚀和剥离共同作用，经过很久改变山谷形态。",
    "visual": "diagram",
    "value": [
     "岩床磨蚀",
     "岩块剥离"
    ]
   },
   {
    "label": "变化",
    "text": "冰川流速、冰层厚度、岩石类型和时间会影响最终形态。",
    "visual": "grid",
    "value": [
     "冰厚",
     "流速",
     "岩性",
     "时间"
    ]
   },
   {
    "label": "结论",
    "text": "谷形是长期地质作用留下的线索，并非仅由一种因素决定。",
    "visual": "compare",
    "value": [
     "冰川作用过程",
     "地貌结果"
    ]
   }
  ]
 },
 {
  "id": "world-011",
  "title": "夏威夷群岛为什么一字排开",
  "category": "地理现象",
  "style": "magazine",
  "source": {
   "title": "美国地质调查局：火山热点",
   "url": "https://www.usgs.gov/faqs/what-a-hotspot-and-how-do-you-know-its-there"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "夏威夷许多岛屿如同海面上的脚印。",
    "visual": "diagram",
    "value": [
     "火山岛链",
     "海洋"
    ]
   },
   {
    "label": "事例",
    "text": "沿岛链向西北方向，火山通常逐渐变老。",
    "visual": "timeline",
    "value": [
     "西北旧火山",
     "东南较新火山"
    ]
   },
   {
    "label": "背景",
    "text": "太平洋板块相对地下的火山热点缓慢移动。",
    "visual": "flow",
    "value": [
     "地下热点",
     "板块运动"
    ]
   },
   {
    "label": "机制",
    "text": "老火山离开热点，新火山活动能在热点附近继续出现。",
    "visual": "diagram",
    "value": [
     "旧火山",
     "新火山",
     "热点"
    ]
   },
   {
    "label": "分布",
    "text": "今天夏威夷大岛位于活跃热点附近，较老岛屿延向西北。",
    "visual": "compare",
    "value": [
     "西北较老",
     "东南较新"
    ]
   },
   {
    "label": "结论",
    "text": "岛链和年龄规律为板块相对热点的运动提供地质线索。",
    "visual": "flow",
    "value": [
     "火山生成",
     "板块移动",
     "岛链"
    ]
   }
  ]
 },
 {
  "id": "world-012",
  "title": "巴拿马运河的船怎么翻山",
  "category": "交通建筑",
  "style": "blueprint",
  "source": {
   "title": "巴拿马运河管理局：运河历史与船闸",
   "url": "https://pancanal.com/en/history-of-the-panama-canal/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "大船不必爬坡，船闸像水做的电梯。",
    "visual": "diagram",
    "value": [
     "低水位",
     "船闸",
     "高水位"
    ]
   },
   {
    "label": "事例",
    "text": "船驶入闸室后关门，灌水或排水使船升降。",
    "visual": "flow",
    "value": [
     "进闸",
     "改变水位",
     "出闸"
    ]
   },
   {
    "label": "背景",
    "text": "运河穿越巴拿马地峡，连接大西洋与太平洋。",
    "visual": "diagram",
    "value": [
     "大西洋",
     "地峡",
     "太平洋"
    ]
   },
   {
    "label": "机制",
    "text": "多个船闸使船从海平面升到加通湖，再降回海平面。",
    "visual": "timeline",
    "value": [
     "海平面",
     "加通湖",
     "海平面"
    ]
   },
   {
    "label": "数字",
    "text": "加通湖约高于海平面26米。",
    "visual": "number",
    "value": {
     "label": "湖面高度（米）",
     "number": 26
    }
   },
   {
    "label": "结论",
    "text": "船要越过的是地峡高处，靠的是水位升降不是海面差。",
    "visual": "compare",
    "value": [
     "水位改变",
     "船舶升降"
    ]
   }
  ]
 },
 {
  "id": "world-013",
  "title": "摩天楼为什么越建越高",
  "category": "交通建筑",
  "style": "magazine",
  "source": {
   "title": "世界高层建筑与都市人居学会（CTBUH）：摩天楼发展史",
   "url": "https://store.ctbuh.org/PDF_Previews/Books/EconomicDrivers_2017_Preview.pdf#page=10"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "为什么传统厚墙建筑逐渐让位于城市高楼？",
    "visual": "compare",
    "value": [
     "厚承重墙",
     "骨架高楼"
    ]
   },
   {
    "label": "事例",
    "text": "19世纪末芝加哥出现由金属骨架承重的高层办公建筑。",
    "visual": "timeline",
    "value": [
     "1880年代",
     "金属结构"
    ]
   },
   {
    "label": "背景",
    "text": "电梯等垂直交通技术让人更容易到达高处楼层。",
    "visual": "flow",
    "value": [
     "楼层",
     "电梯",
     "人员交通"
    ]
   },
   {
    "label": "机制",
    "text": "以钢或铁骨架承担主要重量，外墙不必像传统承重墙那样厚。",
    "visual": "diagram",
    "value": [
     "金属骨架",
     "楼板",
     "外墙"
    ]
   },
   {
    "label": "数字",
    "text": "芝加哥家庭保险大楼1885年建成，常被称为早期摩天楼。",
    "visual": "number",
    "value": {
     "label": "早期摩天楼建成年",
     "number": 1885
    }
   },
   {
    "label": "结论",
    "text": "结构和交通技术，加上城市空间需求，一起推动了高层建筑发展。",
    "visual": "compare",
    "value": [
     "技术条件",
     "城市需求"
    ]
   }
  ]
 },
 {
  "id": "world-014",
  "title": "恒河—布拉马普特拉河三角洲为何易洪涝",
  "category": "地理现象",
  "style": "warm-paper",
  "source": {
   "title": "世界银行：孟加拉国洪水与气候风险",
   "url": "https://documents1.worldbank.org/curated/en/841911468331803769/pdf/702660v10ESW0P0IC000EACC0Bangladesh.pdf#page=13"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "为什么世界大河汇流的三角洲常受洪涝影响？",
    "visual": "diagram",
    "value": [
     "河流汇合",
     "三角洲",
     "海湾"
    ]
   },
   {
    "label": "事例",
    "text": "恒河、布拉马普特拉河与梅格纳河在孟加拉地区形成大型三角洲。",
    "visual": "grid",
    "value": [
     "恒河",
     "布拉马普特拉河",
     "梅格纳河"
    ]
   },
   {
    "label": "背景",
    "text": "低平地形叠加季风降水，使大片地区易遭水淹。",
    "visual": "diagram",
    "value": [
     "低地",
     "季风雨",
     "河网"
    ]
   },
   {
    "label": "机制",
    "text": "洪水既可能来自本地降雨，也来自整个上游流域，沿海还有风暴潮风险。",
    "visual": "flow",
    "value": [
     "上游来水",
     "本地雨水",
     "海岸风暴潮"
    ]
   },
   {
    "label": "数字",
    "text": "世界银行报告指出，孟加拉国约三分之二国土海拔低于5米。",
    "visual": "number",
    "value": {
     "label": "低地海拔阈值（米）",
     "number": 5
    }
   },
   {
    "label": "结论",
    "text": "洪涝成因不仅是河流流量，还涉及地形、降雨和沿海环境。",
    "visual": "compare",
    "value": [
     "河流来水",
     "多重自然条件"
    ]
   }
  ]
 },
 {
  "id": "world-015",
  "title": "山地铁路为什么要利用长弯道和隧道",
  "category": "交通建筑",
  "style": "blackboard",
  "source": {
   "title": "联合国教科文组织：泽默灵铁路",
   "url": "https://whc.unesco.org/en/list/785"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "火车穿过高山，为什么经常沿曲折路线绕开陡坡？",
    "visual": "diagram",
    "value": [
     "陡山",
     "铁路",
     "山谷"
    ]
   },
   {
    "label": "事例",
    "text": "奥地利泽默灵铁路沿山谷、弯曲高架桥与隧道穿行。",
    "visual": "flow",
    "value": [
     "山谷",
     "高架桥",
     "隧道"
    ]
   },
   {
    "label": "背景",
    "text": "一般铁路需要控制坡度与曲线，因此路线受地形约束。",
    "visual": "compare",
    "value": [
     "陡坡直达",
     "缓坡绕行"
    ]
   },
   {
    "label": "机制",
    "text": "适当拉长路线可降低平均坡度，桥梁和隧道帮助跨越障碍。",
    "visual": "diagram",
    "value": [
     "直线距离",
     "延长线路",
     "高度差"
    ]
   },
   {
    "label": "数字",
    "text": "这段19世纪建成的山地铁路长约41公里。",
    "visual": "number",
    "value": {
     "label": "泽默灵铁路长度（公里）",
     "number": 41
    }
   },
   {
    "label": "结论",
    "text": "曲线、坡度和构筑物，是铁路对地形的综合适应。",
    "visual": "grid",
    "value": [
     "曲线",
     "坡度",
     "桥梁",
     "隧道"
    ]
   }
  ]
 },
 {
  "id": "world-016",
  "title": "悬索桥的缆为什么是曲线",
  "category": "交通建筑",
  "style": "blueprint",
  "source": {
   "title": "约翰斯·霍普金斯大学土木工程：悬索桥内力分析",
   "url": "https://www.ce.jhu.edu/perspectives/studies/George%20Washington%20Files/GW_Internal%20Forces.htm"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "桥面较直，为什么主缆却弯成曲线？",
    "visual": "compare",
    "value": [
     "桥面",
     "主缆"
    ]
   },
   {
    "label": "事例",
    "text": "悬索桥以主缆与吊索承载桥面，主缆跨过高塔。",
    "visual": "diagram",
    "value": [
     "桥塔",
     "主缆",
     "竖吊索",
     "桥面"
    ]
   },
   {
    "label": "背景",
    "text": "理想柔性缆索主要通过拉力传递荷载。",
    "visual": "flow",
    "value": [
     "桥面荷载",
     "吊索",
     "主缆"
    ]
   },
   {
    "label": "机制",
    "text": "桥面荷载按水平距离近似均匀时，主缆呈近似抛物线。",
    "visual": "diagram",
    "value": [
     "均匀水平荷载",
     "抛物线"
    ]
   },
   {
    "label": "对比",
    "text": "只承受自身重量的自由悬挂细链，其形状为悬链线而非抛物线。",
    "visual": "compare",
    "value": [
     "悬链线",
     "抛物线"
    ]
   },
   {
    "label": "结论",
    "text": "缆索曲线和荷载分布有关，不同受力条件形状不同。",
    "visual": "flow",
    "value": [
     "不同荷载",
     "平衡受力",
     "不同曲线"
    ]
   }
  ]
 },
 {
  "id": "world-017",
  "title": "为什么许多海岸一天有两次涨潮",
  "category": "地理现象",
  "style": "ink",
  "source": {
   "title": "美国国家海洋与大气管理局：每日高潮次数",
   "url": "https://oceanservice.noaa.gov/facts/high-tide.html"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "不少海岸每天出现两次高潮和两次低潮，但并非全部。",
    "visual": "chart",
    "value": [
     "第一次高潮",
     "低潮",
     "第二次高潮"
    ]
   },
   {
    "label": "事例",
    "text": "同一地点水位反复升降，地方差异可能造成涨幅不同。",
    "visual": "timeline",
    "value": [
     "涨潮",
     "退潮",
     "再涨"
    ]
   },
   {
    "label": "背景",
    "text": "月球和太阳对地球海水的引潮作用形成周期性海面变化。",
    "visual": "orbit",
    "value": [
     "月球",
     "太阳",
     "地球"
    ]
   },
   {
    "label": "机制",
    "text": "简化模型中地球的转动产生两个潮汐隆起相对海岸的周期变化。",
    "visual": "diagram",
    "value": [
     "地球自转",
     "两侧潮汐变化"
    ]
   },
   {
    "label": "数字",
    "text": "典型半日潮两次高潮相隔约12小时25分。",
    "visual": "number",
    "value": {
     "label": "间隔约（小时）",
     "number": 12.42
    }
   },
   {
    "label": "结论",
    "text": "真实潮汐受海盆、地形等影响，有些地区每天仅一次高潮。",
    "visual": "compare",
    "value": [
     "半日潮",
     "全日潮"
    ]
   }
  ]
 },
 {
  "id": "world-018",
  "title": "季风为什么能把雨季搬来",
  "category": "地理现象",
  "style": "magazine",
  "source": {
   "title": "印度气象局：西南季风教学材料",
   "url": "https://mausam.imd.gov.in/met-oly/Met-Olympiad-Study-Material-Junior.pdf#page=33"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "为什么印度的大部分降雨集中在固定季节？",
    "visual": "compare",
    "value": [
     "干季",
     "雨季"
    ]
   },
   {
    "label": "事例",
    "text": "印度夏季西南季风从阿拉伯海及孟加拉湾带来水汽。",
    "visual": "flow",
    "value": [
     "阿拉伯海",
     "孟加拉湾",
     "印度陆地"
    ]
   },
   {
    "label": "背景",
    "text": "夏季陆地与海洋升温差异加强，形成气压和环流变化。",
    "visual": "diagram",
    "value": [
     "受热陆地",
     "较凉海洋",
     "气压差"
    ]
   },
   {
    "label": "机制",
    "text": "湿润气流在有利的抬升条件下冷却成云，并产生降水。",
    "visual": "flow",
    "value": [
     "海洋水汽",
     "湿气流",
     "云雨"
    ]
   },
   {
    "label": "季节",
    "text": "印度西南季风雨季通常在6月至9月，不同地区有显著差异。",
    "visual": "timeline",
    "value": [
     "6月",
     "7月",
     "8月",
     "9月"
    ]
   },
   {
    "label": "结论",
    "text": "季风是季节性大尺度风场变化，陆海热差是重要成因之一。",
    "visual": "compare",
    "value": [
     "短时天气",
     "季节环流"
    ]
   }
  ]
 },
 {
  "id": "world-019",
  "title": "沙漠绿洲的水从哪里来",
  "category": "地理现象",
  "style": "warm-paper",
  "source": {
   "title": "美国地质调查局：荒漠绿洲 Ash Meadows 地下水研究",
   "url": "https://pubs.usgs.gov/wri/wri994079/text/summary.htm"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "黄沙与荒地之间，为什么会突然出现泉水和绿植？",
    "visual": "diagram",
    "value": [
     "荒漠",
     "泉",
     "植被"
    ]
   },
   {
    "label": "事例",
    "text": "美国莫哈韦沙漠的 Ash Meadows 周边分布泉与渗出水。",
    "visual": "diagram",
    "value": [
     "莫哈韦沙漠",
     "泉群"
    ]
   },
   {
    "label": "背景",
    "text": "地下水可存于岩石与土壤孔隙中，不只藏在地下河道里。",
    "visual": "grid",
    "value": [
     "岩石孔隙",
     "含水层"
    ]
   },
   {
    "label": "机制",
    "text": "区域地下水流动至出露条件合适的地方，能形成泉水。",
    "visual": "flow",
    "value": [
     "含水层",
     "地下水通道",
     "泉"
    ]
   },
   {
    "label": "分布",
    "text": "该地区调查记录沿主要断裂系统的30多处泉和渗水点。",
    "visual": "number",
    "value": {
     "label": "已知水点超过",
     "number": 30
    }
   },
   {
    "label": "结论",
    "text": "绿洲可由地下水出露形成，但不同绿洲的供水条件不同。",
    "visual": "compare",
    "value": [
     "地下水补给",
     "地表绿洲"
    ]
   }
  ]
 },
 {
  "id": "world-020",
  "title": "溶洞中的石笋如何长大，真有固定速度吗",
  "category": "地理现象",
  "style": "blackboard",
  "source": {
   "title": "美国国家公园管理局：钟乳石与石笋形成",
   "url": "https://www.nps.gov/ozar/learn/education/speleothems.htm"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "洞底尖笋，是石头被削出来的吗？",
    "visual": "diagram",
    "value": [
     "洞顶滴水",
     "洞底石笋"
    ]
   },
   {
    "label": "事例",
    "text": "石笋通常从洞底向上生长，区别于从洞顶向下的钟乳石。",
    "visual": "compare",
    "value": [
     "洞顶钟乳石",
     "洞底石笋"
    ]
   },
   {
    "label": "背景",
    "text": "雨水通过土壤吸收二氧化碳后，弱酸性水溶解部分石灰岩。",
    "visual": "flow",
    "value": [
     "雨水",
     "二氧化碳",
     "溶解矿物"
    ]
   },
   {
    "label": "机制",
    "text": "含矿物水滴进入洞穴后释放二氧化碳，碳酸钙可沉积。",
    "visual": "diagram",
    "value": [
     "水滴",
     "二氧化碳逸出",
     "钙质沉积"
    ]
   },
   {
    "label": "速度",
    "text": "降水、温度、滴水和溶解物含量不同，生长速度也会不同。",
    "visual": "compare",
    "value": [
     "缓慢沉积",
     "较快沉积"
    ]
   },
   {
    "label": "结论",
    "text": "石笋是无数水滴沉积的结果，不能用统一速度估算每根的年龄。",
    "visual": "timeline",
    "value": [
     "初始沉积",
     "反复滴水",
     "石笋"
    ]
   }
  ]
 },
 {
  "id": "culture-001",
  "title": "为什么隔一段时间复习，可能记得更牢？",
  "category": "学习方法",
  "style": "swiss",
  "source": {
   "title": "Cepeda 等（2008）：间隔学习与长期保持实验（PubMed）",
   "url": "https://pubmed.ncbi.nlm.nih.gov/19076480/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "刚背完重看并非有害；但熟悉感可能让你高估掌握。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "同样的学习次数，分开练习常比集中练习更有利于延迟回忆。",
    "visual": "compare"
   },
   {
    "label": "拆解",
    "text": "隔一段时间试着回忆，再检查遗漏的内容。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "合适的间隔可改善长期保持；越难回忆并非一定越好。",
    "visual": "diagram"
   },
   {
    "label": "示例",
    "text": "一天、三天、七天可作示例，不是统一最优间隔。",
    "visual": "timeline",
    "value": 3
   },
   {
    "label": "边界",
    "text": "间隔太久可能很难提取；难度与最终保持时间都需考虑。",
    "visual": "chart"
   },
   {
    "label": "结论",
    "text": "把多次复习适当分散，再根据实际回忆调整。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-002",
  "title": "合上书回忆，为什么比反复读更管用？",
  "category": "学习方法",
  "style": "blackboard",
  "source": {
   "title": "Roediger 与 Karpicke（2006）：练习测试与长期保持实验（PubMed）",
   "url": "https://pubmed.ncbi.nlm.nih.gov/16507066/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "读得顺畅，并不保证以后能独立答题。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "不少研究中，回忆自测比等量重读更有利于延迟记忆。",
    "visual": "compare"
   },
   {
    "label": "拆解",
    "text": "先尝试回想，再核对答案并纠错。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "提取练习可增强延迟保持，但立即测试时重复学习有时反而较好。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "不熟悉的材料先读懂；提取失败后应及时反馈。",
    "visual": "chart"
   },
   {
    "label": "用法",
    "text": "每读一节，写三句不看原文的解释。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "结论",
    "text": "把部分重复阅读时间换成自测与纠错。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-003",
  "title": "为什么混着练，比一类练透更扎实？",
  "category": "学习方法",
  "style": "warm-paper",
  "source": {
   "title": "Rohrer 与 Taylor：The Shuffling of Mathematics Practice Problems Boosts Learning（南佛罗里达大学）",
   "url": "https://digitalcommons.usf.edu/psy_facpub/1767/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "连做十道同款题，手感好却未必会辨题。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "部分数学练习研究中，交错练习当下不一定更好，延迟测试却有优势。",
    "visual": "chart"
   },
   {
    "label": "拆解",
    "text": "每次换题，都要先判断该用哪种方法。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "交错练习可能帮助辨认题型和选择解法，但不是唯一方法。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "初学内容可先练典型例题，熟悉后逐步混合。",
    "visual": "timeline"
   },
   {
    "label": "用法",
    "text": "一页练习里轮换两到三种题型。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "结论",
    "text": "分块有助于熟悉方法，交错有机会练习辨题。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-004",
  "title": "多问一句「为什么」，记忆为什么变牢？",
  "category": "学习方法",
  "style": "ink",
  "source": {
   "title": "Dunlosky 等（2013）：精细提问等学习技巧综述（APS 官方）",
   "url": "https://www.psychologicalscience.org/publications/journals/pspi/learning-techniques.html"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "背下结论很容易，说出理由却卡住。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "记住一条规律时，追问它靠什么起作用。",
    "visual": "flow"
   },
   {
    "label": "拆解",
    "text": "把新说法和自己已知的经验接上钩。",
    "visual": "diagram"
   },
   {
    "label": "原理",
    "text": "解释性联系有助于整合理解和回忆；效果随任务和已有知识而异。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "如果想不出正确理由，先查证，而不是编造。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "每学一条，补一句「因为……」。",
    "visual": "number",
    "value": 1
   },
   {
    "label": "结论",
    "text": "把结论与已知知识联系起来，再检查理由。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-005",
  "title": "读书先扫标题，为什么比从头念更高效？",
  "category": "学习方法",
  "style": "magazine",
  "source": {
   "title": "斯坦福大学教学与学习中心：SQ3R 阅读方法",
   "url": "https://ctl.stanford.edu/students/reading-efficacy-sq3r-method"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "从头读到尾，未必能抓住教材结构与重点。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "先扫小标题，把每个标题改写成问题。",
    "visual": "grid",
    "value": 5
   },
   {
    "label": "拆解",
    "text": "概览、提问、阅读、复述、复习五步闭环。",
    "visual": "flow",
    "value": 5
   },
   {
    "label": "原理",
    "text": "提前提出问题，能帮助阅读时主动寻找对应信息。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "文学细读不必硬套，更适合教材与论说。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "读前列问题，读后尝试合书逐条作答。",
    "visual": "timeline"
   },
   {
    "label": "结论",
    "text": "先建立阅读问题，再用文本与回忆检验答案。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-006",
  "title": "太简单会走神，太难会放弃，该选哪一档？",
  "category": "学习方法",
  "style": "neon",
  "source": {
   "title": "美国心理学会 APA：最近发展区（Zone of proximal development）",
   "url": "https://dictionary.apa.org/zone-of-proximal-development"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "任务难度太低或太高，都可能降低学习效果。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "独立会做的跳过，够一够能完成的重点练。",
    "visual": "grid"
   },
   {
    "label": "拆解",
    "text": "最近发展区指独立完成能力与借助指导能达到的水平之间。",
    "visual": "diagram"
   },
   {
    "label": "原理",
    "text": "在有适当指导时能完成的任务，是可以进一步学习的任务。",
    "visual": "flow"
   },
   {
    "label": "边界",
    "text": "熟练后逐步减少帮助，并检验能否独立完成。",
    "visual": "timeline"
   },
   {
    "label": "用法",
    "text": "示例：七道能独立做、三道在提示后完成；比例并非理论规定。",
    "visual": "number",
    "value": 7
   },
   {
    "label": "结论",
    "text": "选需要少量指导、逐渐能独立完成的挑战。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-007",
  "title": "把清单放进熟悉的房间，为什么不会忘？",
  "category": "记忆和逻辑",
  "style": "ink",
  "source": {
   "title": "Dresler 等（2017）：位置记忆训练研究（Neuron/PMC）",
   "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5439266/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "购物清单容易忘，熟悉地点却能成为提取线索。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "把待办依次摆在玄关、沙发、餐桌、窗台。",
    "visual": "grid",
    "value": 4
   },
   {
    "label": "拆解",
    "text": "固定路线给顺序，夸张画面给线索。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "将要记内容与熟悉地点联系，可为回忆提供额外线索。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "路线应清晰且熟悉；这种技巧也不能保证完全不忘。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "先定五个固定点位，再放要记的内容。",
    "visual": "number",
    "value": 5
   },
   {
    "label": "结论",
    "text": "抽象清单可用空间线索辅助记忆。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-008",
  "title": "长号码记不住，拆成三段为什么就轻松了？",
  "category": "记忆和逻辑",
  "style": "swiss",
  "source": {
   "title": "Cowan（2001）：短时记忆容量研究（PubMed）",
   "url": "https://pubmed.ncbi.nlm.nih.gov/11515286/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "一串长数字，眼睛扫过却留不下。",
    "visual": "number",
    "value": 11
   },
   {
    "label": "案例",
    "text": "123 4567 8901，比连续十一位数字更易按组阅读。",
    "visual": "compare"
   },
   {
    "label": "拆解",
    "text": "把零散单位组织成对自己有意义的组块，可以减少要记的单位数。",
    "visual": "diagram"
   },
   {
    "label": "原理",
    "text": "受控实验中，工作记忆容量常在约四个组块，并非固定上限。",
    "visual": "number",
    "value": 4
   },
   {
    "label": "边界",
    "text": "分组最好利用熟悉结构；任意分段也可能帮助组织。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "号码与提纲，先找语义断点再记。",
    "visual": "flow"
   },
   {
    "label": "结论",
    "text": "有意义的组块能更有效地利用有限记忆容量。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-009",
  "title": "为什么排版一乱，内容再好也学不进去？",
  "category": "记忆和逻辑",
  "style": "blackboard",
  "source": {
   "title": "Sweller 等（2020）：认知负荷理论与复杂任务学习（伊拉斯姆斯大学研究库）",
   "url": "https://repub.eur.nl/pub/128824"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "同一页教学材料换种排版，理解负担也可能不同。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "图与解释分离太远，读者可能要额外搜寻并整合信息。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "任务内容、已有知识和呈现方式都会影响工作记忆负担。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "原理",
    "text": "无关的搜寻整合可占用有限工作记忆，分散对内容的处理。",
    "visual": "flow"
   },
   {
    "label": "边界",
    "text": "减少不必要的负担，不等于去掉学习所需的思考。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "图文可尽量靠近，删去妨碍理解的装饰；不是所有装饰都无用。",
    "visual": "timeline"
   },
   {
    "label": "结论",
    "text": "先省下找信息的力气，再谈加深理解。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-010",
  "title": "刚学完就忘，是记性差还是复习点不对？",
  "category": "记忆和逻辑",
  "style": "warm-paper",
  "source": {
   "title": "Murre 与 Dros（2015）：复现并分析艾宾浩斯遗忘曲线（PLOS ONE）",
   "url": "https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0120644"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "今天记住，过几天像没见过。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "艾宾浩斯用无意义音节描出遗忘轨迹。",
    "visual": "chart"
   },
   {
    "label": "拆解",
    "text": "艾宾浩斯的研究发现，早期遗忘较快，随后减慢。",
    "visual": "chart"
   },
   {
    "label": "原理",
    "text": "不同初学强度、材料和复习方式会改变后续保持，未必重置同一条曲线。",
    "visual": "timeline"
   },
   {
    "label": "边界",
    "text": "曲线来自特定实验；不同人和材料的遗忘速度差异很大。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "可安排当天、隔天、隔周回顾，再根据回忆表现调整。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "结论",
    "text": "遗忘并非只由记性决定；学习方式与间隔都重要。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-011",
  "title": "「没人证明它是假的」，为什么不算理由？",
  "category": "记忆和逻辑",
  "style": "swiss",
  "source": {
   "title": "斯坦福哲学百科：逻辑谬误（Fallacies）",
   "url": "https://plato.stanford.edu/entries/fallacies/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "一句话听着有理，推演却断了。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "如果仅因某说法尚未被证伪，就断言它必真，理由不足。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "分开看：前提是否成立，结论是否跟得上。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "应看前提对结论是否提供足够支持，不能把态度当成证据。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "指出论证漏洞，不等于证明结论为假；可靠的缺失证据另当别论。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "先复述对方前提，再问一句「所以呢」。",
    "visual": "number",
    "value": 2
   },
   {
    "label": "结论",
    "text": "区分缺乏反证与存在可靠正证。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-012",
  "title": "两句话都对，结论为什么仍可能站不住？",
  "category": "记忆和逻辑",
  "style": "ink",
  "source": {
   "title": "斯坦福哲学百科：亚里士多德逻辑与三段论",
   "url": "https://plato.stanford.edu/entries/aristotle-logic/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "两个前提都是真的，推理仍可能无效。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "猫都是哺乳动物；狗也是哺乳动物；所以狗是猫。这一结论成立吗？",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "拆成两个前提和结论，检查有没有把大类中的不同对象混为一谈。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "原理",
    "text": "有效推理要求前提全真时，结论不可能为假；不只看听起来合理。",
    "visual": "compare"
   },
   {
    "label": "边界",
    "text": "演绎形式有效且前提确真，结论才得到保证。",
    "visual": "flow"
   },
   {
    "label": "用法",
    "text": "例如由所有猫是哺乳动物、小猫是猫，可推出小猫是哺乳动物。",
    "visual": "diagram"
   },
   {
    "label": "结论",
    "text": "先验推理形式，再核事实前提。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-013",
  "title": "不用标识，门把手也在告诉你怎么开？",
  "category": "日常设计",
  "style": "warm-paper",
  "source": {
   "title": "Don Norman：Signifiers, not affordances（作者官网）",
   "url": "https://jnd.org/signifiers-not-affordances/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "有的门让人推，手却伸去拉。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "常见设计用竖向拉手提示拉、用推板提示推，但也受文化与习惯影响。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "形状和位置给出的可理解动作提示，Norman称为示能符（signifier）。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "可供性指环境与行动者间的可能动作，不等同于提示。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "提示与实际可执行动作不一致，会诱发误操作。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "设计凸起或滑槽时，应检验用户能否正确理解其作用。",
    "visual": "grid"
   },
   {
    "label": "结论",
    "text": "让实际可执行的动作拥有清晰、相符的提示。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-014",
  "title": "第一次用就做对，靠的不是说明书？",
  "category": "日常设计",
  "style": "swiss",
  "source": {
   "title": "Nielsen Norman Group：Usability 101（可用性五个质量维度）",
   "url": "https://www.nngroup.com/articles/usability-101-introduction-to-usability/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "如果常用操作总需先查说明书，就值得检查可用性。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "示例：把常用按钮做得更易识别，再观察是否减少误操作。",
    "visual": "number",
    "value": 3
   },
   {
    "label": "拆解",
    "text": "易学、效率、易记、错误与满意度是常见五个质量指标。",
    "visual": "grid",
    "value": 5
   },
   {
    "label": "原理",
    "text": "可用性可通过用户真实任务表现及主观满意度评估。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "新手和熟练者的需求可能不同，需要按场景测试。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "找未使用过的人完成代表性任务，先观察再提问。",
    "visual": "flow"
   },
   {
    "label": "结论",
    "text": "不要只猜用户遇到什么问题，要观察并验证。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-015",
  "title": "三秒扫完一张海报，眼睛先落在哪？",
  "category": "日常设计",
  "style": "magazine",
  "source": {
   "title": "Nielsen Norman Group：Visual Hierarchy in UX（视觉层级）",
   "url": "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "信息同样醒目，读者可能更难分辨重点。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "示例：让标题、时间、地点具有明显的视觉主次。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "拆解",
    "text": "大小、粗细、对比、位置共同排先后。",
    "visual": "diagram"
   },
   {
    "label": "原理",
    "text": "显著的大小或对比差异常能引导注意，但视线受任务影响。",
    "visual": "flow"
   },
   {
    "label": "边界",
    "text": "三层可作设计起点，并非固定最佳数量。",
    "visual": "number",
    "value": 3
   },
   {
    "label": "用法",
    "text": "先定唯一主角，再压低其余信息。",
    "visual": "compare"
   },
   {
    "label": "结论",
    "text": "层级通过视觉差异帮助读者找重点。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-016",
  "title": "缺口没画完，大脑为什么自动补上？",
  "category": "日常设计",
  "style": "blackboard",
  "source": {
   "title": "OpenStax Psychology 2e：格式塔知觉原则",
   "url": "https://openstax.org/books/psychology-2e/pages/5-6-gestalt-principles-of-perception"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "没有连起来的三个角，可能让人感知出整体三角形。",
    "visual": "diagram"
   },
   {
    "label": "案例",
    "text": "示例：由几段断开的弧构成的标志，有时仍像一个圆。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "接近、相似、闭合等原则在组织所见。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "原理",
    "text": "知觉有将分散元素组织成整体的倾向。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "闭合效果受缺口、形状与背景影响；留白不总能被补全。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "用相近间距表示同组，用留白分开异组。",
    "visual": "flow"
   },
   {
    "label": "结论",
    "text": "利用元素关系表达分组或整体，同时验证它能否被识别。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-017",
  "title": "为少数人做的改动，为什么大家都受益？",
  "category": "日常设计",
  "style": "neon",
  "source": {
   "title": "北卡罗来纳州立大学通用设计中心：通用设计原则",
   "url": "https://design.ncsu.edu/wp-content/uploads/2022/11/principles-of-universal-design.pdf"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "无障碍坡道方便轮椅出行，也方便推婴儿车的人。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "自动门让提重物、抱孩子的人同样省力。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "一开始就考虑更广情境，而非事后补救。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "降低不必要的体力和操作负担，能帮助更多使用情境。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "通用设计关注更广用户范围，但不同需要之间仍可能冲突。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "设计前先问：「谁会被这一步挡住？」",
    "visual": "number",
    "value": 1
   },
   {
    "label": "结论",
    "text": "尽早理解不同用户的障碍，有机会改善整体体验。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-018",
  "title": "先观察现场，为什么比先画草图更省事？",
  "category": "日常设计",
  "style": "warm-paper",
  "source": {
   "title": "英国政府服务手册：情境研究与用户观察",
   "url": "https://www.gov.uk/service-manual/user-research/contextual-research-and-observation"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "方案图好看，不保证现场操作方便。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "说明性例子：观察排队后，才发现找零是一个可能瓶颈。",
    "visual": "flow"
   },
   {
    "label": "拆解",
    "text": "先了解使用场景，再定义需求、尝试方案并验证改进。",
    "visual": "timeline"
   },
   {
    "label": "原理",
    "text": "将观察、访谈和实际任务表现结合，而不只靠会议假设。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "用户说的不总等于做的，两边都要对照。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "先观察若干真实操作；具体样本量要按研究目标决定。",
    "visual": "number",
    "value": 3
   },
   {
    "label": "结论",
    "text": "先找出用户的问题，再设计和验证解决办法。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-019",
  "title": "主体正放中间，为什么反而显得呆？",
  "category": "艺术与语言",
  "style": "magazine",
  "source": {
   "title": "佐治亚理工学院：摄影构图与三分法",
   "url": "https://comm.gatech.edu/campus-resources/photo-tips"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "居中构图可显稳定；偏心布局有时会增加动势。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "可试把人物眼睛放在上三分线附近的交点。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "拆解",
    "text": "横竖各分三份，得四条线与四个交点。",
    "visual": "grid",
    "value": 4
   },
   {
    "label": "原理",
    "text": "偏离中心可以改变平衡感，并为视线方向留空间。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "对称建筑、肖像和有意强调稳定时，居中有时更合适。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "先开三分参考线，再决定主体落点。",
    "visual": "flow"
   },
   {
    "label": "结论",
    "text": "三分法是一种可选构图工具，不是必守规则。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-020",
  "title": "两条平行线，画纸上为什么会碰头？",
  "category": "艺术与语言",
  "style": "ink",
  "source": {
   "title": "克利夫兰艺术博物馆：Perspective（透视）",
   "url": "https://www.clevelandart.org/perspective"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "画街道时远处看起来变窄，不代表实际道路变细。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "将向纵深延伸、同方向的屋檐与路边延长，可趋向同一消失点。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "先定视平线与消失点，再拉辅助线。",
    "visual": "flow",
    "value": 2
   },
   {
    "label": "原理",
    "text": "透视投影下，不与画面平行的一组空间平行线汇聚于消失点。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "一点、两点、三点透视是描述常见方向关系的不同模型。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "用法",
    "text": "与画面平行的边线仍可保持平行，不需要汇聚到有限消失点。",
    "visual": "timeline"
   },
   {
    "label": "结论",
    "text": "透视表达的是一定观看位置下的空间投影。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-021",
  "title": "只留一束光，为什么脸忽然有了体积？",
  "category": "艺术与语言",
  "style": "blackboard",
  "source": {
   "title": "英国国家美术馆：Chiaroscuro（明暗对照与体积）",
   "url": "https://www.nationalgallery.org.uk/paintings/glossary/chiaroscuro"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "光线与阴影变化较弱时，立体形状可能不易从明暗判断。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "亮部、暗部、反光与投影有助于表现球体或面部体积。",
    "visual": "diagram",
    "value": 4
   },
   {
    "label": "拆解",
    "text": "先定光源方向，再分受光与背光两大块。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "明暗关系是视觉判断体积的一种深度线索。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "过强对比可能失去细节，可根据表达目的保留层次。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "起稿先眯眼，只看大黑白关系。",
    "visual": "grid"
   },
   {
    "label": "结论",
    "text": "从大的形体明暗入手，再补表面细节。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-022",
  "title": "两种颜色放一起，为什么比单看更鲜明？",
  "category": "艺术与语言",
  "style": "neon",
  "source": {
   "title": "盖蒂博物馆教育资源：印象派色彩与互补色",
   "url": "https://www.getty.edu/education/for_teachers/curricula/impressionism/lesson01.html"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "同一色块在不同背景上，观感可能变化。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "传统艺术色轮中，蓝与橙是互补色，并置时常形成显著对比。",
    "visual": "orbit"
   },
   {
    "label": "拆解",
    "text": "色彩模型不同，互补色关系也会不同；这里使用传统绘画色轮。",
    "visual": "orbit"
   },
   {
    "label": "原理",
    "text": "并置效果与知觉对比有关，并非色块发出的光一定增加。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "高饱和互补色可能很醒目，可调整饱和度、明度或面积。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "大面积中性色，配小面积互补色点睛。",
    "visual": "grid",
    "value": 2
   },
   {
    "label": "结论",
    "text": "观察颜色的关系与背景，再决定如何搭配。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-023",
  "title": "说「时间像小偷」，为什么一下就懂了？",
  "category": "艺术与语言",
  "style": "warm-paper",
  "source": {
   "title": "George Lakoff（2014）：概念隐喻及日常推理（PMC）",
   "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4267278/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "抽象道理难讲，换个具体说法就通了。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "「时间像小偷」形式上是明喻，也借熟悉动作理解抽象流失。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "在概念隐喻理论中，熟悉的源域经验映射到目标域。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "用身体经验或具体场景说明抽象概念，是一种常见理解方式。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "映射只覆盖部分相似关系，不能把比喻当成事实等同。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "讲陌生概念时，先找一处熟悉场景作桥。",
    "visual": "grid"
   },
   {
    "label": "结论",
    "text": "有效比喻帮助理解一种关系，并说明它的边界。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-024",
  "title": "同一观点，为什么换个讲法更有说服力？",
  "category": "艺术与语言",
  "style": "swiss",
  "source": {
   "title": "斯坦福哲学百科：亚里士多德修辞学",
   "url": "https://plato.stanford.edu/entries/aristotle-rhetoric/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "事实相同，不同表达方式可能产生不同的说服效果。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "先给可信背景，再举具体场景，最后给理由。",
    "visual": "flow"
   },
   {
    "label": "拆解",
    "text": "亚里士多德修辞学讨论品格、情感和论证三种说服资源。",
    "visual": "grid",
    "value": 3
   },
   {
    "label": "原理",
    "text": "可信度、情感状态和理由都可能影响听众判断；无固定顺序。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "情绪不能替代证据，可信的说服应允许核实和追问。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "写前标出这段话主要靠哪一条说服。",
    "visual": "number",
    "value": 3
   },
   {
    "label": "结论",
    "text": "好的表达应兼顾可信度、证据和听众理解。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-025",
  "title": "为什么越刷越觉得自己是对的？",
  "category": "人类认知",
  "style": "blackboard",
  "source": {
   "title": "Nickerson（1998）：确认偏误综述（原论文，佛蒙特大学教学存档）",
   "url": "https://pdodds.w3.uvm.edu/teaching/courses/2009-08UVM-300/docs/others/1998/nickerson1998a.pdf"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "支持已有看法的材料，有时会比反例更容易被接受。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "认定某说法后，只点开合心意的标题。",
    "visual": "flow"
   },
   {
    "label": "拆解",
    "text": "确认偏误可表现为偏向搜集、解释和记忆支持已有信念的信息。",
    "visual": "diagram"
   },
   {
    "label": "原理",
    "text": "先前的信念可能影响人选择资料及分配证据权重。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "这种偏向不等于故意撒谎，也并非在每个人每次判断中出现。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "主动找一条最有力的反例，认真读一遍。",
    "visual": "number",
    "value": 1
   },
   {
    "label": "结论",
    "text": "主动考虑什么样的证据会改变自己的看法。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-026",
  "title": "新闻里常见的，为什么总觉得更常发生？",
  "category": "人类认知",
  "style": "neon",
  "source": {
   "title": "Tversky 与 Kahneman（1974）：不确定性判断中的启发式与偏误（原论文，佛蒙特大学存档）",
   "url": "https://pdodds.w3.uvm.edu/files/papers/others/1974/tversky1974a.pdf"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "易想起的事件，可能会被误判为更常见。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "连续看到多条同类报道，有时会让人高估实际频率。",
    "visual": "chart"
   },
   {
    "label": "拆解",
    "text": "用「想起来有多容易」替代「实际有多常见」。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "易回想的事例会被用作频率或可能性的线索，但这个线索并不总准。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "回想难度若跟真实频率相关，它有时也是有用线索。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "下判断前，先找一份基础比例作参照。",
    "visual": "grid"
   },
   {
    "label": "结论",
    "text": "区分回忆的容易程度与实际发生频率。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-027",
  "title": "先看到的那个数字，为什么悄悄改了判断？",
  "category": "人类认知",
  "style": "swiss",
  "source": {
   "title": "Tversky 与 Kahneman（1974）：不确定性判断中的启发式与偏误（原论文，佛蒙特大学存档）",
   "url": "https://pdodds.w3.uvm.edu/files/papers/others/1974/tversky1974a.pdf"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "同一件商品，先看的参照不同，感觉就不同。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "先出现的参考价格，可能影响随后对价格是否合适的判断。",
    "visual": "number",
    "value": 2
   },
   {
    "label": "拆解",
    "text": "即使起始参考值与问题无关，也可能拉动后续估计。",
    "visual": "flow"
   },
   {
    "label": "原理",
    "text": "一种解释是调整不足；锚定还有其他可能机制。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "独立信息与明确比较标准有助于判断，但不保证消除锚定。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "先写下自己的预算与底线，再看标价。",
    "visual": "timeline"
   },
   {
    "label": "结论",
    "text": "先独立判断并核对依据，再与给定参考数比较。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-028",
  "title": "一秒给出的答案，什么时候该再查一遍？",
  "category": "人类认知",
  "style": "ink",
  "source": {
   "title": "Evans 与 Stanovich（2013）：高级认知的双加工理论（PubMed）",
   "url": "https://pubmed.ncbi.nlm.nih.gov/26172965/"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "脱口而出的答案快，却未必稳。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "看到熟悉句式可能迅速作答，再看才发现条件不同。",
    "visual": "diagram"
   },
   {
    "label": "拆解",
    "text": "双加工理论区分较自动的加工与依靠工作记忆的审慎加工。",
    "visual": "grid",
    "value": 2
   },
   {
    "label": "原理",
    "text": "审慎思考可以检验直觉，但不保证正确；两种加工不是两个脑器官。",
    "visual": "flow"
   },
   {
    "label": "边界",
    "text": "熟悉任务常可依赖直觉；陌生或有风险的问题要检查依据。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "涉及金额、承诺与不可逆决定时，强制慢一拍。",
    "visual": "timeline"
   },
   {
    "label": "结论",
    "text": "把直觉当作候选解释，再决定是否需要进一步核实。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-029",
  "title": "越熟越有把握，为什么反而容易答错？",
  "category": "人类认知",
  "style": "warm-paper",
  "source": {
   "title": "Koriat 与 Ma’ayan（2005）：编码与提取流畅度对学习判断的影响（美国教育资源信息中心）",
   "url": "https://eric.ed.gov/?id=EJ698006"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "「我好像懂了」是学习判断，不等于实际掌握。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "看笔记觉得熟悉，有时合书回忆却不顺利。",
    "visual": "flow"
   },
   {
    "label": "拆解",
    "text": "元认知是对自己知道什么的判断与调节。",
    "visual": "diagram"
   },
   {
    "label": "原理",
    "text": "加工或提取流畅度会影响学习判断，这些线索与真实记忆可能不一致。",
    "visual": "diagram"
   },
   {
    "label": "边界",
    "text": "熟悉感不一定造成错误；应以独立回忆和反馈校准。",
    "visual": "compare"
   },
   {
    "label": "用法",
    "text": "每题先估把握，再对答案记录偏差。",
    "visual": "grid",
    "value": 2
   },
   {
    "label": "结论",
    "text": "比较自己的把握与实际结果，调整学习策略。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "culture-030",
  "title": "一串名单里，为什么头和尾最容易被记住？",
  "category": "人类认知",
  "style": "magazine",
  "source": {
   "title": "美国心理学会 APA：系列位置曲线（Serial position curve）",
   "url": "https://dictionary.apa.org/serial-position-curve"
  },
  "beats": [
   {
    "label": "钩子",
    "text": "中间那几项，常常想半天也想不起。",
    "visual": "compare"
   },
   {
    "label": "案例",
    "text": "在典型的自由回忆实验中，列表开头和结尾的项目常有优势。",
    "visual": "chart",
    "value": 10
   },
   {
    "label": "拆解",
    "text": "一种经典解释是首因优势与复述有关，近因优势与近期可提取性有关。",
    "visual": "grid",
    "value": 2
   },
   {
    "label": "原理",
    "text": "不同任务中的首因、近因成因有多种解释，并非只有一种存储模型。",
    "visual": "flow"
   },
   {
    "label": "边界",
    "text": "记忆顺序效应会受任务及回忆方式影响，不能推广成每次都记住首尾。",
    "visual": "chart"
   },
   {
    "label": "用法",
    "text": "做口头总结时，可在开头说明重点、结尾再次复述。",
    "visual": "timeline",
    "value": 2
   },
   {
    "label": "结论",
    "text": "顺序能影响回忆概率，但不决定每个人记住什么。",
    "visual": "flow"
   }
  ]
 },
 {
  "id": "stem2-001",
  "title": "UDP：消息可以直接发出去吗",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 768: User Datagram Protocol",
   "url": "https://www.rfc-editor.org/rfc/rfc768.html"
  },
  "beats": [
   {
    "label": "一条消息",
    "text": "游戏传来位置更新，旧版本和新版本谁更有价值？",
    "visual": "compare",
    "value": [
     "旧位置",
     "新位置"
    ]
   },
   {
    "label": "数据报",
    "text": "UDP以独立的数据报为传输单位。",
    "visual": "diagram",
    "value": [
     "数据报A",
     "数据报B"
    ]
   },
   {
    "label": "少量机制",
    "text": "UDP本身不提供保证送达、按序交付或重传。",
    "visual": "flow",
    "value": [
     "发送",
     "网络",
     "接收"
    ]
   },
   {
    "label": "乱序到达",
    "text": "应用可能先收到新数据，也可能丢失旧数据。",
    "visual": "timeline",
    "value": [
     "B",
     "缺失A"
    ]
   },
   {
    "label": "自己负责",
    "text": "应用若需要可靠性或拥塞控制，应另加合适机制。",
    "visual": "diagram",
    "value": [
     "序号",
     "确认",
     "限速"
    ]
   },
   {
    "label": "选择",
    "text": "低时延业务有时可接受丢失；协议不是越简单越快。",
    "visual": "compare",
    "value": [
     "延迟",
     "可靠性"
    ]
   }
  ]
 },
 {
  "id": "stem2-002",
  "title": "WebSocket：为什么不用反复询问服务器",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "IETF RFC 6455: The WebSocket Protocol",
   "url": "https://www.rfc-editor.org/rfc/rfc6455.html"
  },
  "beats": [
   {
    "label": "在线聊天",
    "text": "如果消息每秒发生，浏览器每秒问一次服务器合适吗？",
    "visual": "flow",
    "value": [
     "客户端",
     "服务器"
    ]
   },
   {
    "label": "持续连接",
    "text": "传统WebSocket建立握手后，在TCP上进行双向消息通信。",
    "visual": "diagram",
    "value": [
     "握手",
     "连接"
    ]
   },
   {
    "label": "服务器主动",
    "text": "已建立的连接允许服务端向客户端传消息。",
    "visual": "flow",
    "value": "服务器 到 客户端"
   },
   {
    "label": "客户端发送",
    "text": "同一连接也允许客户端提交消息。",
    "visual": "flow",
    "value": "客户端 到 服务器"
   },
   {
    "label": "成本",
    "text": "连接长期存在，需要管理断开、重连与资源。",
    "visual": "compare",
    "value": [
     "建立",
     "保持",
     "关闭"
    ]
   },
   {
    "label": "结论",
    "text": "双向实时业务可少做重复问询，但并非所有网页都需要。",
    "visual": "grid",
    "value": [
     "即时聊天",
     "普通页面"
    ]
   }
  ]
 },
 {
  "id": "stem2-003",
  "title": "HTTP范围请求：为什么能断点续传",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 9110: HTTP Semantics",
   "url": "https://www.rfc-editor.org/rfc/rfc9110.html#section-14"
  },
  "beats": [
   {
    "label": "长文件",
    "text": "已经下载100KB，断线后能否只下载后面的部分？",
    "visual": "timeline",
    "value": [
     "0KB",
     "100KB",
     "200KB"
    ]
   },
   {
    "label": "Range",
    "text": "客户端可请求表示中的特定字节范围。",
    "visual": "diagram",
    "value": "Range: bytes=100000-"
   },
   {
    "label": "部分响应",
    "text": "支持范围的服务器可返回206及对应的内容范围。",
    "visual": "number",
    "value": "206"
   },
   {
    "label": "合并",
    "text": "客户端确认是同一版本后，将有效片段组合。",
    "visual": "flow",
    "value": [
     "前半段",
     "后半段"
    ]
   },
   {
    "label": "版本检查",
    "text": "如果服务端资源已经改变，旧片段可能不能继续复用。",
    "visual": "compare",
    "value": [
     "旧版本",
     "新版本"
    ]
   },
   {
    "label": "边界",
    "text": "服务器也可以不响应Range而返回整个资源。",
    "visual": "diagram",
    "value": [
     "206",
     "200"
    ]
   }
  ]
 },
 {
  "id": "stem2-004",
  "title": "HTTP重定向：为什么地址会自动变化",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "IETF RFC 9110: HTTP Semantics",
   "url": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4"
  },
  "beats": [
   {
    "label": "旧地址",
    "text": "进入已搬家的网页，浏览器为何自动到了新地址？",
    "visual": "flow",
    "value": [
     "旧URL",
     "新URL"
    ]
   },
   {
    "label": "状态码",
    "text": "服务端可返回3xx重定向响应。",
    "visual": "number",
    "value": "3xx"
   },
   {
    "label": "新地址",
    "text": "Location头往往指出后续请求的目标。",
    "visual": "diagram",
    "value": [
     "Location",
     "目标"
    ]
   },
   {
    "label": "301与302",
    "text": "301表明资源永久移动，302是临时性的重定向。",
    "visual": "compare",
    "value": [
     "301永久",
     "302临时"
    ]
   },
   {
    "label": "方法差别",
    "text": "307和308要求重定向时保留请求方法。",
    "visual": "compare",
    "value": [
     "307",
     "308"
    ]
   },
   {
    "label": "结论",
    "text": "重定向是协议的一部分，不能仅凭状态码就断定资源已成功加载。",
    "visual": "flow",
    "value": [
     "重定向",
     "最终响应"
    ]
   }
  ]
 },
 {
  "id": "stem2-005",
  "title": "CRC：怎样发现数据传错了",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "Python 官方文档：zlib.crc32 校验",
   "url": "https://docs.python.org/3/library/zlib.html#zlib.crc32"
  },
  "beats": [
   {
    "label": "一个比特错",
    "text": "网络收到一串数据，如何发现某些传输错误？",
    "visual": "grid",
    "value": [
     "原始字节",
     "到达字节"
    ]
   },
   {
    "label": "校验值",
    "text": "CRC把数据按特定算法转换为一个校验值。",
    "visual": "diagram",
    "value": [
     "数据",
     "CRC"
    ]
   },
   {
    "label": "发送",
    "text": "发送方将数据及其校验值交给接收方。",
    "visual": "flow",
    "value": [
     "数据",
     "校验值"
    ]
   },
   {
    "label": "验证",
    "text": "接收方重新计算CRC，和收到的校验值比较。",
    "visual": "compare",
    "value": [
     "原CRC",
     "再计算"
    ]
   },
   {
    "label": "不能纠错",
    "text": "不一致提示数据可能已改变，但不能单凭CRC恢复原文。",
    "visual": "diagram",
    "value": "错误检出"
   },
   {
    "label": "边界",
    "text": "CRC不是身份认证，也不适合抵抗蓄意篡改。",
    "visual": "compare",
    "value": [
     "传输校验",
     "密码认证"
    ]
   }
  ]
 },
 {
  "id": "stem2-006",
  "title": "位掩码：用几个比特记录开关状态",
  "category": "计算机",
  "style": "neon",
  "source": {
   "title": "Python 官方语言参考：按位运算",
   "url": "https://docs.python.org/3/reference/expressions.html#binary-bitwise-operations"
  },
  "beats": [
   {
    "label": "三个开关",
    "text": "三个选项独立打开关闭，需要三个变量吗？",
    "visual": "grid",
    "value": [
     "A",
     "B",
     "C"
    ]
   },
   {
    "label": "位表示",
    "text": "每一位可用0或1表示某个开关。",
    "visual": "grid",
    "value": "101"
   },
   {
    "label": "按位与",
    "text": "取出对应位置的位，可检查该项是否开启。",
    "visual": "diagram",
    "value": "101 AND 010=000"
   },
   {
    "label": "按位或",
    "text": "把目标位设为1，可以独立开启对应项。",
    "visual": "flow",
    "value": "101 OR 010=111"
   },
   {
    "label": "限制",
    "text": "每项需对应明确的位，不能把同一位分配两种含义。",
    "visual": "compare",
    "value": [
     "位0",
     "位1",
     "位2"
    ]
   },
   {
    "label": "关键",
    "text": "按位运算适合紧凑标记；复杂状态也许更适合结构化数据。",
    "visual": "diagram",
    "value": [
     "紧凑",
     "清晰"
    ]
   }
  ]
 },
 {
  "id": "stem2-007",
  "title": "有界双端队列：空间满了怎么办",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "Python 官方文档：collections.deque",
   "url": "https://docs.python.org/3/library/collections.html#collections.deque"
  },
  "beats": [
   {
    "label": "只保存最近三条",
    "text": "先后收到A、B、C、D，容量只有3个位置。",
    "visual": "grid",
    "value": [
     "A",
     "B",
     "C",
     "D"
    ]
   },
   {
    "label": "有界结构",
    "text": "设置最大长度3，允许队列只保留有限成员。",
    "visual": "diagram",
    "value": "容量3"
   },
   {
    "label": "前三条",
    "text": "加入A、B、C，队列达到容量限制。",
    "visual": "timeline",
    "value": [
     "A",
     "B",
     "C"
    ]
   },
   {
    "label": "再加入D",
    "text": "Python有界deque从这一端加入时，自动移除另一端元素。",
    "visual": "flow",
    "value": [
     "B",
     "C",
     "D"
    ]
   },
   {
    "label": "不同用途",
    "text": "如果旧数据不能丢失，则应采用其他溢出处理策略。",
    "visual": "compare",
    "value": [
     "覆盖旧值",
     "拒绝新值"
    ]
   },
   {
    "label": "适用场景",
    "text": "最近记录或日志窗口适用这种有限容量模型。",
    "visual": "number",
    "value": "3"
   }
  ]
 },
 {
  "id": "stem2-008",
  "title": "二进制：为何1010代表十",
  "category": "计算机",
  "style": "blackboard",
  "source": {
   "title": "Python 官方文档：整数常量",
   "url": "https://docs.python.org/3/reference/lexical_analysis.html#integer-literals"
  },
  "beats": [
   {
    "label": "四个比特",
    "text": "二进制1010代表十进制多少？",
    "visual": "grid",
    "value": [
     "1",
     "0",
     "1",
     "0"
    ]
   },
   {
    "label": "位权",
    "text": "从右往左各位权重依次为1、2、4、8。",
    "visual": "number",
    "value": [
     "8",
     "4",
     "2",
     "1"
    ]
   },
   {
    "label": "对应相乘",
    "text": "1 乘 8＋0 乘 4＋1 乘 2＋0 乘 1。",
    "visual": "diagram",
    "value": [
     "8",
     "0",
     "2",
     "0"
    ]
   },
   {
    "label": "加起来",
    "text": "8＋2＝10，这就是十进制结果。",
    "visual": "number",
    "value": "10"
   },
   {
    "label": "多一位",
    "text": "每向左一位，权重加倍，因此N个无符号位能表示2ⁿ个值。",
    "visual": "chart",
    "value": [
     "2",
     "4",
     "8",
     "16"
    ]
   },
   {
    "label": "结论",
    "text": "二进制不是新数量，只是同一个数换一种表示。",
    "visual": "compare",
    "value": [
     "1010₂",
     "10₁₀"
    ]
   }
  ]
 },
 {
  "id": "stem2-009",
  "title": "外键：数据库怎样维持关联",
  "category": "计算机",
  "style": "blueprint",
  "source": {
   "title": "SQLite 官方文档：Foreign Key Support",
   "url": "https://www.sqlite.org/foreignkeys.html"
  },
  "beats": [
   {
    "label": "订单归属",
    "text": "一份订单引用用户17号，但用户表没有17，怎么办？",
    "visual": "diagram",
    "value": [
     "用户17",
     "订单"
    ]
   },
   {
    "label": "外键",
    "text": "外键约束可要求引用值对应父表的有效键。",
    "visual": "flow",
    "value": [
     "子表",
     "父表"
    ]
   },
   {
    "label": "正确插入",
    "text": "存在用户17时，合法的订单关联能通过约束。",
    "visual": "diagram",
    "value": "订单 到 用户17"
   },
   {
    "label": "错误引用",
    "text": "若约束已启用，不符合要求的引用会被拒绝。",
    "visual": "compare",
    "value": [
     "有效键",
     "缺失键"
    ]
   },
   {
    "label": "行为设定",
    "text": "删除父记录时的处理依所定义的外键动作而不同。",
    "visual": "flow",
    "value": [
     "限制",
     "级联"
    ]
   },
   {
    "label": "结论",
    "text": "外键帮助数据库维护引用完整性，不是仅供程序员阅读的注释。",
    "visual": "grid",
    "value": "引用完整性"
   }
  ]
 },
 {
  "id": "stem2-010",
  "title": "SQL的NULL为何不等于零",
  "category": "计算机",
  "style": "blackboard",
  "source": {
   "title": "SQLite 官方文档：SQL Language Expressions",
   "url": "https://sqlite.org/lang_expr.html"
  },
  "beats": [
   {
    "label": "价格未知",
    "text": "商品价格没填，是否可以当作0元？",
    "visual": "compare",
    "value": [
     "未知",
     "0元"
    ]
   },
   {
    "label": "缺失标记",
    "text": "NULL可用于表示未知、缺失或不适用的信息。",
    "visual": "diagram",
    "value": "NULL"
   },
   {
    "label": "不等于零",
    "text": "0是已知数值，NULL不是一个零值。",
    "visual": "compare",
    "value": [
     "NULL",
     "0"
    ]
   },
   {
    "label": "比较结果",
    "text": "在标准SQL中，普通相等比较包含NULL会得到未知。",
    "visual": "flow",
    "value": "NULL = NULL  到  UNKNOWN"
   },
   {
    "label": "专门条件",
    "text": "应使用IS NULL检查该值是否为NULL。",
    "visual": "diagram",
    "value": "IS NULL"
   },
   {
    "label": "区别",
    "text": "业务中应明确区分缺失和真实的零。",
    "visual": "grid",
    "value": [
     "未知价格",
     "免费"
    ]
   }
  ]
 },
 {
  "id": "stem2-011",
  "title": "基准率：为什么高准确率仍可能误报",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：条件概率与树图",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/3-5-tree-and-venn-diagrams"
  },
  "beats": [
   {
    "label": "质检筛选",
    "text": "1000件模拟产品，10件有缺陷。筛选能抓90%的缺陷。",
    "visual": "grid",
    "value": [
     "1000",
     "10"
    ]
   },
   {
    "label": "真正检出",
    "text": "假设10件中9件被标记。",
    "visual": "number",
    "value": "9"
   },
   {
    "label": "误报",
    "text": "其余990件的10%也被标记，共99件。",
    "visual": "number",
    "value": "99"
   },
   {
    "label": "标记总数",
    "text": "9件真缺陷加99件正常品，共108件被标记。",
    "visual": "number",
    "value": "108"
   },
   {
    "label": "计算比例",
    "text": "标记后真正有缺陷的比例为9÷108，约8.3%。",
    "visual": "chart",
    "value": "8.3%"
   },
   {
    "label": "关键",
    "text": "筛查结果需结合基础发生率和误报率，不能只看检出率。",
    "visual": "compare",
    "value": [
     "检出率",
     "真实比例"
    ]
   }
  ]
 },
 {
  "id": "stem2-012",
  "title": "相关关系为什么不是因果",
  "category": "数学",
  "style": "blackboard",
  "source": {
   "title": "OpenStax Introductory Statistics：抽样变异及因果关系",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling"
  },
  "beats": [
   {
    "label": "同涨同落",
    "text": "冰品销量和空调使用同时上升，冰品导致空调使用吗？",
    "visual": "chart",
    "value": [
     "冰品销量",
     "空调使用"
    ]
   },
   {
    "label": "共同变化",
    "text": "两个变量在一组数据中一起变化，是一种相关现象。",
    "visual": "diagram",
    "value": [
     "变量A",
     "变量B"
    ]
   },
   {
    "label": "第三因素",
    "text": "高温可能同时让冰品销量及空调使用增加。",
    "visual": "flow",
    "value": [
     "温度",
     "冰品",
     "空调"
    ]
   },
   {
    "label": "对照",
    "text": "要分析因果，应考虑替代解释和研究设计。",
    "visual": "compare",
    "value": [
     "相关",
     "因果"
    ]
   },
   {
    "label": "实验思路",
    "text": "条件允许时，随机分配能减少部分混杂影响。",
    "visual": "grid",
    "value": [
     "对照组",
     "实验组"
    ]
   },
   {
    "label": "结论",
    "text": "相关可提供线索，但不能单独建立因果关系。",
    "visual": "diagram",
    "value": "相关 ≠ 因果"
   }
  ]
 },
 {
  "id": "stem2-013",
  "title": "95%置信区间究竟有何含义",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：置信区间章节回顾",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/8-chapter-review"
  },
  "beats": [
   {
    "label": "看一条区间",
    "text": "一次估计得到一个95%置信区间，95%指什么？",
    "visual": "diagram",
    "value": "区间"
   },
   {
    "label": "固定参数",
    "text": "频率学派模型中，待估参数本身是固定的。",
    "visual": "number",
    "value": "真实参数"
   },
   {
    "label": "重复抽样",
    "text": "同样方法反复抽样，每次会产生不同的区间。",
    "visual": "timeline",
    "value": [
     "区间A",
     "区间B",
     "区间C"
    ]
   },
   {
    "label": "覆盖比例",
    "text": "在模型条件成立时，长期约95%的区间会覆盖真实参数。",
    "visual": "chart",
    "value": "95%"
   },
   {
    "label": "单次不能保证",
    "text": "一个已经算出的区间是否覆盖真实参数，仍未知。",
    "visual": "compare",
    "value": [
     "覆盖",
     "未覆盖"
    ]
   },
   {
    "label": "记住",
    "text": "95%描述的是推断方法长期的覆盖表现。",
    "visual": "diagram",
    "value": "长期覆盖率"
   }
  ]
 },
 {
  "id": "stem2-014",
  "title": "样本量翻四倍为何误差减半",
  "category": "数学",
  "style": "dark-math",
  "source": {
   "title": "OpenStax Introductory Statistics：置信区间公式回顾",
   "url": "https://openstax.org/books/introductory-statistics-2e/pages/8-formula-review"
  },
  "beats": [
   {
    "label": "两组样本",
    "text": "从同一总体独立抽样，100次和400次的均值谁更稳定？",
    "visual": "compare",
    "value": [
     "n=100",
     "n=400"
    ]
   },
   {
    "label": "随机波动",
    "text": "不同样本的均值会上下波动。",
    "visual": "chart",
    "value": "样本均值"
   },
   {
    "label": "标准误",
    "text": "在独立同分布且总体方差有限时，均值标准误是σ除以√n。",
    "visual": "number",
    "value": "SE=σ/√n"
   },
   {
    "label": "放大样本",
    "text": "n从100到400，平方根从10变为20。",
    "visual": "number",
    "value": [
     "10",
     "20"
    ]
   },
   {
    "label": "减半",
    "text": "保持σ相同，均值标准误变成原来的二分之一。",
    "visual": "compare",
    "value": [
     "SE",
     "SE÷2"
    ]
   },
   {
    "label": "注意",
    "text": "样本量增加可以减少随机误差，却不能消除系统偏差。",
    "visual": "diagram",
    "value": [
     "波动",
     "偏差"
    ]
   }
  ]
 },
 {
  "id": "stem2-015",
  "title": "P值不是假设为真的概率",
  "category": "数学",
  "style": "blackboard",
  "source": {
   "title": "美国统计协会 ASA：P值声明（2016）",
   "url": "https://www.amstat.org/asa/files/pdfs/P-ValueStatement.pdf"
  },
  "beats": [
   {
    "label": "实验结果",
    "text": "p=0.03意味着原假设只有3%可能成立吗？",
    "visual": "number",
    "value": "0.03"
   },
   {
    "label": "先设模型",
    "text": "检验先规定原假设及统计量分布的条件。",
    "visual": "diagram",
    "value": [
     "原假设",
     "统计量"
    ]
   },
   {
    "label": "计算尾部",
    "text": "P值是在该假设与模型下，得出至少同样极端结果的概率。",
    "visual": "chart",
    "value": "尾部概率"
   },
   {
    "label": "不是反向",
    "text": "P值没有直接告诉你原假设为真的概率。",
    "visual": "compare",
    "value": [
     "结果概率",
     "假设概率"
    ]
   },
   {
    "label": "谨慎",
    "text": "它也不直接等于效应大小，需结合估计和研究质量。",
    "visual": "diagram",
    "value": [
     "效应量",
     "研究设计"
    ]
   },
   {
    "label": "结论",
    "text": "不要把一种统计量解释成它从未承诺的概率。",
    "visual": "grid",
    "value": "正确条件"
   }
  ]
 },
 {
  "id": "stem2-016",
  "title": "液压：小力为何能托起较重物体",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：帕斯卡定律",
   "url": "https://openstax.org/books/college-physics-2e/pages/11-5-pascals-principle"
  },
  "beats": [
   {
    "label": "两个活塞",
    "text": "封闭液体连接大小不同的活塞，小活塞施力会怎样？",
    "visual": "diagram",
    "value": [
     "小活塞",
     "大活塞"
    ]
   },
   {
    "label": "传递压强",
    "text": "理想条件下，施加的压强变化传遍封闭流体。",
    "visual": "flow",
    "value": "压强变化"
   },
   {
    "label": "面积差异",
    "text": "假设小端与大端活塞面积比为1:5。",
    "visual": "number",
    "value": "1:5"
   },
   {
    "label": "力的变化",
    "text": "同高度且忽略摩擦时，小端10N对应大端50N。",
    "visual": "number",
    "value": [
     "10N",
     "50N"
    ]
   },
   {
    "label": "也有代价",
    "text": "理想不可压缩液体中，小端需移动较长距离。",
    "visual": "compare",
    "value": [
     "大力短行程",
     "小力长行程"
    ]
   },
   {
    "label": "核心",
    "text": "液压传递并转换力与位移，并不凭空创造能量。",
    "visual": "diagram",
    "value": [
     "力",
     "位移"
    ]
   }
  ]
 },
 {
  "id": "stem2-017",
  "title": "缩窄的水管：流速为什么变快",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：流体流动章节总结",
   "url": "https://openstax.org/books/college-physics-2e/pages/12-section-summary"
  },
  "beats": [
   {
    "label": "流动水管",
    "text": "水平密闭管道变窄，水能否慢慢在窄处继续通过？",
    "visual": "diagram",
    "value": [
     "宽管",
     "窄管"
    ]
   },
   {
    "label": "连续性",
    "text": "稳定不可压缩流动中，各截面的体积流率相等。",
    "visual": "flow",
    "value": "流入=流出"
   },
   {
    "label": "面积减半",
    "text": "若截面积减半，为保持流率不变，平均流速需加倍。",
    "visual": "number",
    "value": "A 到 A÷2"
   },
   {
    "label": "能量关系",
    "text": "在理想水平流动中，速度增加可对应静压下降。",
    "visual": "compare",
    "value": [
     "速度高",
     "静压低"
    ]
   },
   {
    "label": "现实差异",
    "text": "真实液体有黏性、湍流和能量损失，不能盲用理想模型。",
    "visual": "chart",
    "value": [
     "理想",
     "实际"
    ]
   },
   {
    "label": "记住",
    "text": "对流动现象，先明确边界条件再使用公式。",
    "visual": "diagram",
    "value": [
     "连续方程",
     "能量条件"
    ]
   }
  ]
 },
 {
  "id": "stem2-018",
  "title": "比热容：为什么海水升温慢",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：温度变化与热容量",
   "url": "https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity"
  },
  "beats": [
   {
    "label": "相同的热量",
    "text": "同质量的不同材料吸收同样多热量，温度上升一定一样吗？",
    "visual": "compare",
    "value": [
     "材料A",
     "材料B"
    ]
   },
   {
    "label": "比热容",
    "text": "在没有相变的适用条件下，Q=mcΔT。",
    "visual": "number",
    "value": "Q=mcΔT"
   },
   {
    "label": "能量相同",
    "text": "假设两份样品均为1kg，吸收4200J。",
    "visual": "diagram",
    "value": [
     "1kg",
     "4200J"
    ]
   },
   {
    "label": "比热不同",
    "text": "若比热容分别为4200和2100 J/(kg·℃)，温升分别为1℃和2℃。",
    "visual": "number",
    "value": [
     "1℃",
     "2℃"
    ]
   },
   {
    "label": "水的特点",
    "text": "水的比热容较大，同质量吸收相同热量时温升通常较小。",
    "visual": "chart",
    "value": [
     "高比热",
     "低温升"
    ]
   },
   {
    "label": "边界",
    "text": "真实海洋还受流动、蒸发、深度等因素影响。",
    "visual": "diagram",
    "value": [
     "热量",
     "海洋过程"
    ]
   }
  ]
 },
 {
  "id": "stem2-019",
  "title": "热传导：为什么金属把手容易冰手",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：热传导、对流与辐射",
   "url": "https://openstax.org/books/college-physics-2e/pages/14-section-summary"
  },
  "beats": [
   {
    "label": "同室温材料",
    "text": "木头和金属在同一室内放很久，摸起来为何不同？",
    "visual": "compare",
    "value": [
     "木",
     "金属"
    ]
   },
   {
    "label": "温度可能相同",
    "text": "两者达到热平衡时温度可以接近。",
    "visual": "number",
    "value": "同室温"
   },
   {
    "label": "热流",
    "text": "手通常较暖，接触时热量从手向较冷物体传递。",
    "visual": "flow",
    "value": "手 到 物体"
   },
   {
    "label": "材料差异",
    "text": "很多金属导热能力较强，能较快带走接触处的热。",
    "visual": "chart",
    "value": [
     "导热快",
     "导热慢"
    ]
   },
   {
    "label": "皮肤感受",
    "text": "感到更冷反映热交换速率，不一定是实际温度更低。",
    "visual": "diagram",
    "value": [
     "温度",
     "热交换"
    ]
   },
   {
    "label": "边界",
    "text": "接触面积、材料热容量等也影响触感。",
    "visual": "compare",
    "value": [
     "接触",
     "材料"
    ]
   }
  ]
 },
 {
  "id": "stem2-020",
  "title": "真空里没有空气为什么仍能感到太阳热",
  "category": "物理",
  "style": "dark-math",
  "source": {
   "title": "OpenStax College Physics：热传导、对流与辐射",
   "url": "https://openstax.org/books/college-physics-2e/pages/14-section-summary"
  },
  "beats": [
   {
    "label": "没有空气",
    "text": "太阳到地球之间大部分是近似真空，热量怎么到来？",
    "visual": "orbit",
    "value": [
     "太阳",
     "地球"
    ]
   },
   {
    "label": "传热机制",
    "text": "热传递可经传导、对流或辐射发生。",
    "visual": "grid",
    "value": [
     "传导",
     "对流",
     "辐射"
    ]
   },
   {
    "label": "辐射",
    "text": "辐射以电磁波传输能量，不需要物质作为介质。",
    "visual": "flow",
    "value": "电磁波"
   },
   {
    "label": "到达地球",
    "text": "地表及大气吸收部分太阳辐射，能量转为内部能等。",
    "visual": "diagram",
    "value": [
     "光",
     "吸收"
    ]
   },
   {
    "label": "热平衡",
    "text": "物体也会发射热辐射，能量交换与温度及表面特性有关。",
    "visual": "compare",
    "value": [
     "吸收",
     "发射"
    ]
   },
   {
    "label": "结论",
    "text": "真空阻断常规对流和传导，却不阻断电磁辐射。",
    "visual": "diagram",
    "value": [
     "真空",
     "电磁波"
    ]
   }
  ]
 },
 {
  "id": "stem2-021",
  "title": "共振：为什么推秋千要找准节奏",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：振动与共振",
   "url": "https://openstax.org/books/college-physics-2e/pages/16-section-summary"
  },
  "beats": [
   {
    "label": "轻轻推几次",
    "text": "每次推力不大，秋千为何越荡越明显？",
    "visual": "diagram",
    "value": "秋千"
   },
   {
    "label": "自然振动",
    "text": "摆动系统有与自身属性有关的自然频率。",
    "visual": "orbit",
    "value": "自然频率"
   },
   {
    "label": "周期驱动",
    "text": "周期性外力不断给系统输入能量。",
    "visual": "timeline",
    "value": [
     "推",
     "摆",
     "推"
    ]
   },
   {
    "label": "接近共振",
    "text": "驱动频率接近自然频率时，响应振幅可能显著增大。",
    "visual": "chart",
    "value": [
     "振幅",
     "频率"
    ]
   },
   {
    "label": "阻尼影响",
    "text": "摩擦和空气阻力等会消耗能量，限制振幅。",
    "visual": "compare",
    "value": [
     "低阻尼",
     "高阻尼"
    ]
   },
   {
    "label": "应用边界",
    "text": "工程结构要考虑振动风险，但不能仅凭一个频率就断定安全性。",
    "visual": "diagram",
    "value": [
     "频率",
     "阻尼"
    ]
   }
  ]
 },
 {
  "id": "stem2-022",
  "title": "电容：为何能短时储存电能",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：电容及储能",
   "url": "https://openstax.org/books/college-physics-2e/pages/19-section-summary"
  },
  "beats": [
   {
    "label": "两个导体",
    "text": "两块彼此绝缘的导体，如何形成储能元件？",
    "visual": "diagram",
    "value": [
     "极板",
     "绝缘介质"
    ]
   },
   {
    "label": "电荷分离",
    "text": "两极板可分别积累等量异号电荷。",
    "visual": "grid",
    "value": [
     "正电荷",
     "负电荷"
    ]
   },
   {
    "label": "电场能量",
    "text": "极板间的电场储存能量。",
    "visual": "orbit",
    "value": "电场"
   },
   {
    "label": "容量",
    "text": "理想电容关系为Q=CV。",
    "visual": "number",
    "value": "Q=CV"
   },
   {
    "label": "能量公式",
    "text": "理想线性电容储能W=½CV²。",
    "visual": "number",
    "value": "W=½CV²"
   },
   {
    "label": "边界",
    "text": "真实电容有额定电压和漏电等限制，不能无限储能。",
    "visual": "diagram",
    "value": "额定范围"
   }
  ]
 },
 {
  "id": "stem2-023",
  "title": "电磁感应：磁铁动一下如何产生电压",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：电磁感应",
   "url": "https://openstax.org/books/college-physics-2e/pages/23-section-summary"
  },
  "beats": [
   {
    "label": "一个线圈",
    "text": "线圈旁放着磁铁，一直静置就会持续产生感应电压吗？",
    "visual": "diagram",
    "value": [
     "磁铁",
     "线圈"
    ]
   },
   {
    "label": "磁通量",
    "text": "磁场穿过线圈所形成的磁通量与磁场及几何有关。",
    "visual": "orbit",
    "value": "磁通量"
   },
   {
    "label": "发生变化",
    "text": "移动磁铁或改变线圈方向，可能让穿过线圈的磁通量改变。",
    "visual": "flow",
    "value": "变化磁通"
   },
   {
    "label": "法拉第定律",
    "text": "磁通量随时间变化，会产生感应电动势。",
    "visual": "number",
    "value": "ε=-N·dΦ/dt"
   },
   {
    "label": "方向规律",
    "text": "感应效应趋向反抗导致它的磁通变化。",
    "visual": "compare",
    "value": [
     "增加",
     "减少"
    ]
   },
   {
    "label": "结论",
    "text": "关键不只是有磁场，而是磁通量在改变。",
    "visual": "diagram",
    "value": [
     "静止磁通",
     "变化磁通"
    ]
   }
  ]
 },
 {
  "id": "stem2-024",
  "title": "弹簧为什么拉长越多越难拉",
  "category": "物理",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：胡克定律与弹性势能",
   "url": "https://openstax.org/books/college-physics-2e/pages/16-section-summary"
  },
  "beats": [
   {
    "label": "两个拉伸量",
    "text": "同一个弹簧拉伸1厘米和2厘米时，作用力怎样变化？",
    "visual": "compare",
    "value": [
     "1cm",
     "2cm"
    ]
   },
   {
    "label": "形变",
    "text": "在适当线性弹性范围，回复力与偏离平衡的位移成正比。",
    "visual": "diagram",
    "value": "F=-kx"
   },
   {
    "label": "弹簧系数",
    "text": "k描述这种比例关系，也反映弹簧的刚度。",
    "visual": "number",
    "value": "k"
   },
   {
    "label": "拉伸加倍",
    "text": "若仍处于线性范围，拉伸位移加倍，对应力的大小也加倍。",
    "visual": "chart",
    "value": [
     "x",
     "2x"
    ]
   },
   {
    "label": "能量",
    "text": "弹性势能随位移的平方增长。",
    "visual": "number",
    "value": "U=½kx²"
   },
   {
    "label": "边界",
    "text": "过度形变可能离开线性弹性范围甚至永久变形。",
    "visual": "compare",
    "value": [
     "弹性",
     "永久变形"
    ]
   }
  ]
 },
 {
  "id": "stem2-025",
  "title": "应力与应变：同样拉力为何细杆更容易变形",
  "category": "工程",
  "style": "blueprint",
  "source": {
   "title": "OpenStax College Physics：弹性、应力和应变",
   "url": "https://openstax.org/books/college-physics-2e/pages/5-3-elasticity-stress-and-strain"
  },
  "beats": [
   {
    "label": "两根杆",
    "text": "同材质、同长度，两根直杆粗细不同，承受同样轴向拉力。",
    "visual": "compare",
    "value": [
     "粗杆",
     "细杆"
    ]
   },
   {
    "label": "应力",
    "text": "平均轴向正应力等于拉力除以截面积。",
    "visual": "number",
    "value": "σ=F/A"
   },
   {
    "label": "截面积影响",
    "text": "细杆面积小，相同拉力产生更高的平均应力。",
    "visual": "chart",
    "value": [
     "小面积",
     "大应力"
    ]
   },
   {
    "label": "应变",
    "text": "相对伸长量ΔL/L就是轴向应变。",
    "visual": "number",
    "value": "ε=ΔL/L"
   },
   {
    "label": "材料关系",
    "text": "在小变形线弹性范围,同材质应力越高，轴向应变越大。",
    "visual": "diagram",
    "value": "σ=Eε"
   },
   {
    "label": "注意",
    "text": "实际构件强度还受缺陷、形状及受力方式影响。",
    "visual": "compare",
    "value": [
     "理想杆",
     "实际构件"
    ]
   }
  ]
 },
 {
  "id": "nature2-001",
  "title": "为什么先看见闪电，后来才听见雷声？",
  "category": "气象自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家气象局：闪电科学",
   "url": "https://www.weather.gov/safety/lightning-science-overview"
  },
  "beats": [
   {
    "label": "同一场雷暴",
    "text": "闪光几乎立刻到眼前，雷声却迟一点。",
    "visual": "compare",
    "value": [
     "闪电",
     "雷声"
    ]
   },
   {
    "label": "一种放电",
    "text": "雷云中电荷分离，形成强烈电场。",
    "visual": "diagram",
    "value": [
     "正电荷",
     "负电荷",
     "雷云"
    ]
   },
   {
    "label": "空气升温",
    "text": "闪电通过空气时，可使空气迅速升温。",
    "visual": "flow",
    "value": [
     "放电通道",
     "急速升温"
    ]
   },
   {
    "label": "冲击波",
    "text": "空气迅速膨胀，形成向外传播的声音冲击。",
    "visual": "diagram",
    "value": [
     "热空气",
     "向外声波"
    ]
   },
   {
    "label": "传递速度不同",
    "text": "光比空气中的声波传播快得多。",
    "visual": "compare",
    "value": [
     "光",
     "声音"
    ]
   },
   {
    "label": "注意",
    "text": "听到雷声就可能处于雷电危险区，应尽快进安全室内。",
    "visual": "flow",
    "value": [
     "雷声",
     "远离空旷处",
     "安全室内"
    ]
   }
  ]
 },
 {
  "id": "nature2-002",
  "title": "盛夏的雷雨为什么会落下冰雹？",
  "category": "气象自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家气象局：雷暴天气",
   "url": "https://www.weather.gov/wrn/spring-thunderstorm-sm"
  },
  "beats": [
   {
    "label": "七月的冰",
    "text": "地面很热，云里却能有冰。",
    "visual": "compare",
    "value": [
     "地面热空气",
     "高空冷空气"
    ]
   },
   {
    "label": "上升气流",
    "text": "强雷暴中的空气能将水滴带到高处。",
    "visual": "flow",
    "value": [
     "暖湿空气",
     "雷云",
     "高空"
    ]
   },
   {
    "label": "低温区",
    "text": "高空可冷到足以让水滴冻结。",
    "visual": "diagram",
    "value": [
     "冷层",
     "水滴",
     "冰粒"
    ]
   },
   {
    "label": "逐渐长大",
    "text": "冰粒碰上过冷水滴并继续增长。",
    "visual": "timeline",
    "value": [
     "冰核",
     "附加冰层",
     "冰雹"
    ]
   },
   {
    "label": "落下来",
    "text": "当上升气流难以托住时，冰雹落向地面。",
    "visual": "flow",
    "value": [
     "上升气流",
     "冰雹",
     "地面"
    ]
   },
   {
    "label": "答案",
    "text": "地面的季节很热，并不表示云内温度也高。",
    "visual": "compare",
    "value": [
     "地面温度",
     "高空温度"
    ]
   }
  ]
 },
 {
  "id": "nature2-003",
  "title": "下雪、雨夹冰粒和冻雨，有什么不同？",
  "category": "气象自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家气象局：冬季降水",
   "url": "https://www.weather.gov/source/zhu/ZHU_Training_Page/winter_stuff/winter_wx/winter_wx.html"
  },
  "beats": [
   {
    "label": "三种降水",
    "text": "同一场冬季天气，落到地面的水可能不同。",
    "visual": "grid",
    "value": [
     "雪",
     "冰粒",
     "冻雨"
    ]
   },
   {
    "label": "冷层中生长",
    "text": "大气冷层中的冰晶能长成雪花。",
    "visual": "diagram",
    "value": [
     "冷层",
     "冰晶",
     "雪花"
    ]
   },
   {
    "label": "一路寒冷",
    "text": "雪花没有显著融化时，可直接落地。",
    "visual": "flow",
    "value": [
     "雪花",
     "冷空气",
     "地面"
    ]
   },
   {
    "label": "先融再冻",
    "text": "雪经过暖层融化，再过足够深的冷层形成冰粒。",
    "visual": "flow",
    "value": [
     "雪",
     "暖层",
     "冷层"
    ]
   },
   {
    "label": "浅冷层",
    "text": "过冷雨滴保持液态，接触冷物体后可能结冰。",
    "visual": "diagram",
    "value": [
     "雨滴",
     "浅冷层",
     "表面冰"
    ]
   },
   {
    "label": "答案",
    "text": "高空到地面的温度剖面，决定降水如何变化。",
    "visual": "chart",
    "value": [
     "高度",
     "温度",
     "降水形态"
    ]
   }
  ]
 },
 {
  "id": "nature2-004",
  "title": "天气预报还有几度，为什么草上却结霜？",
  "category": "气象自然",
  "style": "ink",
  "source": {
   "title": "美国国家气象局：露与霜形成",
   "url": "https://www.weather.gov/source/zhu/ZHU_Training_Page/fog_stuff/Dew_Frost/Dew_Frost.htm"
  },
  "beats": [
   {
    "label": "奇怪的清晨",
    "text": "气温显示高于零度，叶片却有薄霜。",
    "visual": "compare",
    "value": [
     "天气气温",
     "叶面温度"
    ]
   },
   {
    "label": "夜间冷却",
    "text": "晴朗微风的夜间，地表可通过辐射失去热量。",
    "visual": "diagram",
    "value": [
     "地表",
     "天空",
     "散热"
    ]
   },
   {
    "label": "局部更冷",
    "text": "贴近地面的温度可能低于标准观测高度的气温。",
    "visual": "chart",
    "value": [
     "地面",
     "近地层",
     "高处"
    ]
   },
   {
    "label": "霜晶形成",
    "text": "若表面够冷且空气条件合适，水汽可直接凝华成冰晶。",
    "visual": "flow",
    "value": [
     "水汽",
     "冷叶面",
     "霜晶"
    ]
   },
   {
    "label": "测量位置",
    "text": "天气观测气温通常在离地面一定高度测得。",
    "visual": "diagram",
    "value": [
     "温度计",
     "标准高度",
     "草地"
    ]
   },
   {
    "label": "答案",
    "text": "天气气温和草叶表面温度，不一定相同。",
    "visual": "compare",
    "value": [
     "观测气温",
     "物体表面"
    ]
   }
  ]
 },
 {
  "id": "nature2-005",
  "title": "海边的风为什么白天夜晚可能反着吹？",
  "category": "气象自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家气象局：海陆风",
   "url": "https://www.weather.gov/hfo/kids"
  },
  "beats": [
   {
    "label": "方向掉头",
    "text": "白天风从海吹向岸，夜里可能吹向海。",
    "visual": "compare",
    "value": [
     "海风",
     "陆风"
    ]
   },
   {
    "label": "白天升温",
    "text": "陆地常比附近海水升温快。",
    "visual": "chart",
    "value": [
     "陆地升温",
     "海水升温"
    ]
   },
   {
    "label": "暖空气上升",
    "text": "陆上空气受热上升，近地海上空气流来补充。",
    "visual": "flow",
    "value": [
     "海",
     "近地气流",
     "陆地"
    ]
   },
   {
    "label": "夜间冷却",
    "text": "夜间陆地往往比水体冷却快。",
    "visual": "chart",
    "value": [
     "陆地降温",
     "海水降温"
    ]
   },
   {
    "label": "反向环流",
    "text": "合适条件下，循环反向，形成离岸陆风。",
    "visual": "diagram",
    "value": [
     "陆地",
     "近地外流",
     "海"
    ]
   },
   {
    "label": "结论",
    "text": "海陆升降温速度不同，能驱动局部昼夜风。",
    "visual": "cycle",
    "value": [
     "白天加热",
     "夜间冷却",
     "风向变化"
    ]
   }
  ]
 },
 {
  "id": "nature2-006",
  "title": "为什么同一座山一面潮湿，一面干燥？",
  "category": "气象自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家公园管理局：雨影效应",
   "url": "https://www.nps.gov/teachers/classrooms/weather-patterns-of-the-pacific-coast.htm"
  },
  "beats": [
   {
    "label": "山的两面",
    "text": "同一座山，迎风坡多雨，背风坡可能很干。",
    "visual": "compare",
    "value": [
     "迎风坡",
     "背风坡"
    ]
   },
   {
    "label": "湿空气来临",
    "text": "含水汽空气遇到山脉阻挡。",
    "visual": "diagram",
    "value": [
     "湿空气",
     "山脉"
    ]
   },
   {
    "label": "迎风抬升",
    "text": "空气沿坡上升，膨胀冷却。",
    "visual": "flow",
    "value": [
     "湿空气",
     "抬升",
     "冷却"
    ]
   },
   {
    "label": "云雨出现",
    "text": "空气达到饱和后凝结，可能产生降水。",
    "visual": "diagram",
    "value": [
     "山坡",
     "云",
     "雨"
    ]
   },
   {
    "label": "背风下沉",
    "text": "空气越过山顶后下沉并压缩升温，相对湿度降低。",
    "visual": "flow",
    "value": [
     "山顶",
     "下沉空气",
     "干燥侧"
    ]
   },
   {
    "label": "答案",
    "text": "地形能通过抬升与下沉，改变降雨的空间分布。",
    "visual": "compare",
    "value": [
     "多雨区",
     "雨影区"
    ]
   }
  ]
 },
 {
  "id": "nature2-007",
  "title": "地震是大地突然移动，还是一直在偷偷移动？",
  "category": "地球自然",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：地震原因",
   "url": "https://www.usgs.gov/faqs/what-earthquake-and-what-causes-them-happen?items_per_page=6&page=1"
  },
  "beats": [
   {
    "label": "大地很稳吗",
    "text": "脚下地壳看着不动，板块却能缓慢运动。",
    "visual": "diagram",
    "value": [
     "地壳",
     "板块"
    ]
   },
   {
    "label": "边缘卡住",
    "text": "岩石断层的部分区段受到摩擦阻碍。",
    "visual": "compare",
    "value": [
     "板块运动",
     "断层阻力"
    ]
   },
   {
    "label": "应力累积",
    "text": "周围板块运动会慢慢积累变形和应力。",
    "visual": "timeline",
    "value": [
     "初始",
     "变形",
     "应力增加"
    ]
   },
   {
    "label": "突然滑动",
    "text": "当应力超过阻力时，断层可能发生突然错动。",
    "visual": "diagram",
    "value": [
     "断层面",
     "错动"
    ]
   },
   {
    "label": "释放能量",
    "text": "地震波从破裂处向外传播。",
    "visual": "flow",
    "value": [
     "破裂",
     "地震波",
     "地面摇动"
    ]
   },
   {
    "label": "结论",
    "text": "漫长缓慢的应力积累，可以导致突然的破裂。",
    "visual": "compare",
    "value": [
     "缓慢积累",
     "快速释放"
    ]
   }
  ]
 },
 {
  "id": "nature2-008",
  "title": "火山灰不是烧剩的灰，为什么能飘得那么远？",
  "category": "地球自然",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：火山灰成因与物质组成",
   "url": "https://volcanoes.usgs.gov/volcanic_ash/ash.html"
  },
  "beats": [
   {
    "label": "两种灰",
    "text": "火山灰不是木头烧过之后剩下的灰烬。",
    "visual": "compare",
    "value": [
     "草木灰",
     "火山灰"
    ]
   },
   {
    "label": "岩浆中的气体",
    "text": "爆炸性喷发时，岩浆上升使溶解气体膨胀。",
    "visual": "diagram",
    "value": [
     "岩浆",
     "气泡",
     "火山通道"
    ]
   },
   {
    "label": "破碎形成",
    "text": "喷发能把岩浆和岩石打碎成细小的岩石、玻璃和矿物碎片。",
    "visual": "flow",
    "value": [
     "岩浆",
     "岩石",
     "微小碎屑"
    ]
   },
   {
    "label": "不同粒径",
    "text": "较粗重的碎屑往往较早落地，细颗粒则更易留在空气中。",
    "visual": "compare",
    "value": [
     "较大碎片",
     "微小火山灰"
    ]
   },
   {
    "label": "风的运输",
    "text": "高空风可以把微小火山灰向远方输送。",
    "visual": "flow",
    "value": [
     "火山口",
     "高空气流",
     "下风地区"
    ]
   },
   {
    "label": "答案",
    "text": "火山灰可远距离传播，原因是颗粒细小并能被风携带。",
    "visual": "compare",
    "value": [
     "近处落积",
     "远距离运输"
    ]
   }
  ]
 },
 {
  "id": "nature2-009",
  "title": "下雨为什么会让山坡突然滑动？",
  "category": "地球自然",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：滑坡原因",
   "url": "https://www.usgs.gov/faqs/what-a-landslide-and-what-causes-one"
  },
  "beats": [
   {
    "label": "斜坡平衡",
    "text": "山坡上的岩土受到重力，也有结构提供抵抗。",
    "visual": "diagram",
    "value": [
     "岩土",
     "重力",
     "抵抗力"
    ]
   },
   {
    "label": "入渗降雨",
    "text": "雨水逐渐进入土壤、裂缝和岩石孔隙。",
    "visual": "flow",
    "value": [
     "雨水",
     "土层",
     "裂缝"
    ]
   },
   {
    "label": "孔隙水压",
    "text": "某些情况下孔隙水压力升高，降低边坡抗剪强度。",
    "visual": "chart",
    "value": [
     "水压",
     "有效接触",
     "抗滑力"
    ]
   },
   {
    "label": "越过极限",
    "text": "下滑作用超过抵抗力，就可能发生滑坡。",
    "visual": "compare",
    "value": [
     "下滑力",
     "抵抗力"
    ]
   },
   {
    "label": "多种诱因",
    "text": "地震、融雪、河流侵蚀等也可能引发滑坡。",
    "visual": "grid",
    "value": [
     "降雨",
     "地震",
     "侵蚀"
    ]
   },
   {
    "label": "结论",
    "text": "雨水未必是唯一原因，但可打破已脆弱的边坡平衡。",
    "visual": "flow",
    "value": [
     "不稳定边坡",
     "诱因",
     "滑动"
    ]
   }
  ]
 },
 {
  "id": "nature2-010",
  "title": "为什么冰川不是一块静止的冰？",
  "category": "地球自然",
  "style": "blueprint",
  "source": {
   "title": "美国国家公园管理局：冰川怎样移动",
   "url": "https://www.nps.gov/articles/howglaciersmove.htm"
  },
  "beats": [
   {
    "label": "静止的假象",
    "text": "冰川看起来凝固不动，实际上会缓慢流动。",
    "visual": "compare",
    "value": [
     "快照",
     "长期变化"
    ]
   },
   {
    "label": "厚冰很重",
    "text": "大量冰雪积累后，在自身重力作用下产生应力。",
    "visual": "diagram",
    "value": [
     "厚冰",
     "重力",
     "山谷"
    ]
   },
   {
    "label": "内部变形",
    "text": "冰晶可变形、重新排列，冰体逐渐移动。",
    "visual": "grid",
    "value": [
     "冰晶",
     "变形",
     "新排列"
    ]
   },
   {
    "label": "滑过底面",
    "text": "有的冰川底部水能帮助冰体沿床面滑动。",
    "visual": "flow",
    "value": [
     "冰川",
     "融水",
     "岩床"
    ]
   },
   {
    "label": "时间尺度",
    "text": "短时间难以察觉，长期却能观察到明显位移。",
    "visual": "timeline",
    "value": [
     "今天",
     "数月",
     "多年"
    ]
   },
   {
    "label": "核心",
    "text": "冰川是逐渐变形与移动的大块冰体，不是固定石块。",
    "visual": "compare",
    "value": [
     "固态外观",
     "缓慢流动"
    ]
   }
  ]
 },
 {
  "id": "nature2-011",
  "title": "冰箱的冰块透明，冰川为什么常呈蓝色？",
  "category": "地球自然",
  "style": "blueprint",
  "source": {
   "title": "美国地质调查局：冰川的蓝色成因",
   "url": "https://www.usgs.gov/faqs/why-glacier-ice-blue"
  },
  "beats": [
   {
    "label": "两种冰块",
    "text": "冰箱里水冻结后常近乎无色，厚冰川却能有鲜明蓝色。",
    "visual": "compare",
    "value": [
     "冰箱冰块",
     "厚冰川"
    ]
   },
   {
    "label": "白色入射",
    "text": "太阳光包含不同波长的可见光。",
    "visual": "diagram",
    "value": [
     "可见光",
     "冰体"
    ]
   },
   {
    "label": "颜色被选择",
    "text": "冰体对红色等较长波长光的吸收更明显。",
    "visual": "compare",
    "value": [
     "长波长",
     "短波长"
    ]
   },
   {
    "label": "光路较长",
    "text": "光在厚冰体内部经过更长路径，红光吸收更多。",
    "visual": "flow",
    "value": [
     "入射",
     "长光路",
     "选择吸收"
    ]
   },
   {
    "label": "蓝色显露",
    "text": "较多蓝色光被传输和散射，能从冰体到达眼睛。",
    "visual": "diagram",
    "value": [
     "蓝色光",
     "冰晶",
     "观察者"
    ]
   },
   {
    "label": "答案",
    "text": "厚冰体呈蓝色主要与光在冰中吸收的波长差异有关。",
    "visual": "compare",
    "value": [
     "短冰体光路",
     "长冰体光路"
    ]
   }
  ]
 },
 {
  "id": "nature2-012",
  "title": "一圈年轮能讲出树的多少秘密？",
  "category": "森林生态",
  "style": "warm-paper",
  "source": {
   "title": "美国国家公园管理局：树轮研究",
   "url": "https://www.nps.gov/tont/learn/nature/dendrochronology.htm"
  },
  "beats": [
   {
    "label": "木头时间线",
    "text": "切面上层层环纹，像树的生长日记。",
    "visual": "diagram",
    "value": [
     "树心",
     "年轮",
     "树皮"
    ]
   },
   {
    "label": "生长季变化",
    "text": "许多树种在不同生长阶段形成不同木质组织。",
    "visual": "timeline",
    "value": [
     "早材",
     "晚材",
     "生长环"
    ]
   },
   {
    "label": "记录宽度",
    "text": "水分、温度等条件会影响树轮宽窄。",
    "visual": "compare",
    "value": [
     "较窄年轮",
     "较宽年轮"
    ]
   },
   {
    "label": "寻找同年",
    "text": "研究者比较多棵树的环纹变化模式。",
    "visual": "grid",
    "value": [
     "树A环纹",
     "树B环纹",
     "共同模式"
    ]
   },
   {
    "label": "校准日期",
    "text": "交叉定年能让一些年轮对应特定公历年份。",
    "visual": "timeline",
    "value": [
     "个体记录",
     "对比",
     "年份匹配"
    ]
   },
   {
    "label": "答案",
    "text": "年轮不只是年龄，也能帮助推断过去的生长环境。",
    "visual": "flow",
    "value": [
     "年龄",
     "气候",
     "森林变化"
    ]
   }
  ]
 },
 {
  "id": "nature2-013",
  "title": "石头上的地衣到底是什么生物？",
  "category": "森林生态",
  "style": "botanic",
  "source": {
   "title": "美国国家公园管理局：地衣",
   "url": "https://www.nps.gov/bela/learn/nature/lichens.htm"
  },
  "beats": [
   {
    "label": "石头花纹",
    "text": "岩石上绿色或灰色的斑点，看着像苔藓。",
    "visual": "compare",
    "value": [
     "地衣",
     "苔藓"
    ]
   },
   {
    "label": "两组伙伴",
    "text": "地衣是真菌与藻类或蓝细菌等形成的共生系统。",
    "visual": "grid",
    "value": [
     "真菌",
     "藻类",
     "蓝细菌"
    ]
   },
   {
    "label": "分享能量",
    "text": "具光合作用能力的伙伴，能提供部分有机物。",
    "visual": "flow",
    "value": [
     "太阳",
     "光合伙伴",
     "有机物"
    ]
   },
   {
    "label": "获得保护",
    "text": "真菌通常提供结构，并帮助取得水分、营养。",
    "visual": "diagram",
    "value": [
     "真菌结构",
     "水分",
     "共生伙伴"
    ]
   },
   {
    "label": "环境指示",
    "text": "某些地衣物种对空气和气候条件变化敏感。",
    "visual": "compare",
    "value": [
     "适宜环境",
     "受扰环境"
    ]
   },
   {
    "label": "答案",
    "text": "地衣是一种共生生活方式，而不是普通小植物。",
    "visual": "flow",
    "value": [
     "共生伙伴",
     "共同结构",
     "适应环境"
    ]
   }
  ]
 },
 {
  "id": "nature2-014",
  "title": "秋天的黄叶原本就藏着黄色吗？",
  "category": "森林生态",
  "style": "botanic",
  "source": {
   "title": "美国林务局：秋叶色彩研究",
   "url": "https://www.fs.usda.gov/nrs/pubs/jrnl/2009/nrs_2009_archetti_001.pdf#page=1"
  },
  "beats": [
   {
    "label": "一片叶子",
    "text": "夏天翠绿，秋天变黄，颜色是突然生成的吗？",
    "visual": "compare",
    "value": [
     "夏叶",
     "黄叶"
    ]
   },
   {
    "label": "绿色占优势",
    "text": "绿叶有叶绿素，也常有类胡萝卜素等其他色素。",
    "visual": "grid",
    "value": [
     "叶绿素",
     "类胡萝卜素"
    ]
   },
   {
    "label": "绿色减少",
    "text": "秋季叶绿素分解后，一些原有黄色色素更加可见。",
    "visual": "timeline",
    "value": [
     "绿色主导",
     "叶绿素减少",
     "黄色显露"
    ]
   },
   {
    "label": "红色有不同来源",
    "text": "某些树种在秋季还会新合成花青素。",
    "visual": "flow",
    "value": [
     "叶片",
     "花青素",
     "红色"
    ]
   },
   {
    "label": "种类不同",
    "text": "树种和生长条件影响叶片最终呈现的色彩。",
    "visual": "compare",
    "value": [
     "黄色",
     "橙色",
     "红色"
    ]
   },
   {
    "label": "结论",
    "text": "有些秋色来自旧色素显露，有些来自新色素产生。",
    "visual": "diagram",
    "value": [
     "旧色素",
     "新色素",
     "秋色"
    ]
   }
  ]
 },
 {
  "id": "nature2-015",
  "title": "森林里倒下的大树，为什么不是没有用的废物？",
  "category": "森林生态",
  "style": "warm-paper",
  "source": {
   "title": "美国鱼类及野生动物管理局：鱼类与树木",
   "url": "https://www.fws.gov/story/quiet-love-affair-between-fish-and-trees"
  },
  "beats": [
   {
    "label": "倒木还活跃",
    "text": "一棵树倒下后，就完全退出生态系统了吗？",
    "visual": "diagram",
    "value": [
     "倒木",
     "土壤",
     "溪流"
    ]
   },
   {
    "label": "形成栖息地",
    "text": "溪流里的大树枝和树干能改变水流、创造庇护空间。",
    "visual": "flow",
    "value": [
     "溪流",
     "倒木",
     "庇护区"
    ]
   },
   {
    "label": "昆虫和微生物",
    "text": "叶片和木材可供许多小生物利用和分解。",
    "visual": "grid",
    "value": [
     "落叶",
     "菌类",
     "水生昆虫"
    ]
   },
   {
    "label": "食物传递",
    "text": "水生昆虫等生物又成为部分鱼类的食物。",
    "visual": "flow",
    "value": [
     "植物碎屑",
     "昆虫",
     "鱼"
    ]
   },
   {
    "label": "缓慢循环",
    "text": "倒木长期影响局部栖息地和物质循环。",
    "visual": "timeline",
    "value": [
     "树木倒下",
     "分解",
     "生态循环"
    ]
   },
   {
    "label": "答案",
    "text": "死亡个体的物质和结构，仍能支持新的生命。",
    "visual": "compare",
    "value": [
     "死树",
     "新的栖息地"
    ]
   }
  ]
 },
 {
  "id": "nature2-016",
  "title": "蚯蚓为什么能帮土壤形成细小通道？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "USDA自然资源保护局：蚯蚓与土壤",
   "url": "https://www.nrcs.usda.gov/state-offices/illinois/soil-tech-note-10a-earthworms"
  },
  "beats": [
   {
    "label": "地下小工",
    "text": "蚯蚓不种庄稼，却能改变根系周围的土地。",
    "visual": "diagram",
    "value": [
     "蚯蚓",
     "土粒",
     "根"
    ]
   },
   {
    "label": "穿行",
    "text": "它在土壤中挖掘并形成孔道。",
    "visual": "flow",
    "value": [
     "蚯蚓",
     "孔隙",
     "通道"
    ]
   },
   {
    "label": "空气和水",
    "text": "孔道为部分空气和水分进入深层提供通路。",
    "visual": "diagram",
    "value": [
     "空气",
     "水",
     "孔道"
    ]
   },
   {
    "label": "根的路径",
    "text": "根系有时能沿适宜的孔道继续生长。",
    "visual": "flow",
    "value": [
     "幼根",
     "通道",
     "较深根区"
    ]
   },
   {
    "label": "分解残体",
    "text": "蚯蚓还参与有机残体的分解和移动。",
    "visual": "timeline",
    "value": [
     "残体",
     "利用",
     "排出物"
    ]
   },
   {
    "label": "结论",
    "text": "微小土壤动物可以改变土壤结构与物质循环。",
    "visual": "compare",
    "value": [
     "原土",
     "生物改造后的土"
    ]
   }
  ]
 },
 {
  "id": "nature2-017",
  "title": "真菌为什么可以和植物的根互相帮助？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "USDA农业研究局：土壤生物",
   "url": "https://www.ars.usda.gov/plains-area/sidney-mt/northern-plains-agricultural-research-laboratory/nparl-docs/just-for-kids/soils-organisms/"
  },
  "beats": [
   {
    "label": "根部伙伴",
    "text": "一些植物根部的真菌并不是病原。",
    "visual": "compare",
    "value": [
     "病原真菌",
     "共生真菌"
    ]
   },
   {
    "label": "特殊连接",
    "text": "某些真菌与根形成菌根共生关系。",
    "visual": "diagram",
    "value": [
     "植物根",
     "真菌菌丝"
    ]
   },
   {
    "label": "探索土壤",
    "text": "纤细菌丝能延伸到根附近的土壤空间。",
    "visual": "grid",
    "value": [
     "根",
     "菌丝",
     "土壤颗粒"
    ]
   },
   {
    "label": "获得养分",
    "text": "真菌可帮助部分植物获取养分。",
    "visual": "flow",
    "value": [
     "土壤养分",
     "菌丝",
     "根"
    ]
   },
   {
    "label": "回报伙伴",
    "text": "植物可把光合作用获得的部分碳源提供给真菌。",
    "visual": "flow",
    "value": [
     "阳光",
     "植物",
     "真菌"
    ]
   },
   {
    "label": "结论",
    "text": "二者互相交换资源，但具体效果随物种和环境变化。",
    "visual": "cycle",
    "value": [
     "植物碳源",
     "菌丝养分",
     "共生"
    ]
   }
  ]
 },
 {
  "id": "nature2-018",
  "title": "幼苗缺光时为什么容易又长又细？",
  "category": "植物与农业",
  "style": "botanic",
  "source": {
   "title": "明尼苏达大学推广部：幼苗问题",
   "url": "https://blog-fruit-vegetable-ipm.extension.umn.edu/2020/04/troubleshooting-seedling-issues.html"
  },
  "beats": [
   {
    "label": "两棵幼苗",
    "text": "一棵矮壮，一棵却细长得站不直。",
    "visual": "compare",
    "value": [
     "健壮苗",
     "徒长苗"
    ]
   },
   {
    "label": "光线不同",
    "text": "不足的光照是幼苗徒长的常见原因之一。",
    "visual": "diagram",
    "value": [
     "充足光",
     "遮阴",
     "幼苗"
    ]
   },
   {
    "label": "伸长生长",
    "text": "许多幼苗在不足光时会拉长节间。",
    "visual": "timeline",
    "value": [
     "短节间",
     "伸长",
     "细长茎"
    ]
   },
   {
    "label": "力学影响",
    "text": "细长结构可能更难支撑自身重量。",
    "visual": "compare",
    "value": [
     "短粗茎",
     "细长茎"
    ]
   },
   {
    "label": "管理条件",
    "text": "适合该作物的充足光照有助于形成健壮幼苗。",
    "visual": "flow",
    "value": [
     "观察灯光",
     "适当调整",
     "幼苗生长"
    ]
   },
   {
    "label": "答案",
    "text": "长得高不一定长得好，徒长可能是光照不足的信号。",
    "visual": "compare",
    "value": [
     "高度",
     "生长质量"
    ]
   }
  ]
 },
 {
  "id": "nature2-019",
  "title": "土壤中的有机质为什么重要？",
  "category": "植物与农业",
  "style": "warm-paper",
  "source": {
   "title": "USDA自然资源保护局：土壤有机质",
   "url": "https://www.nrcs.usda.gov/state-offices/illinois/soil-tech-note-12a-soil-organic-matter-som"
  },
  "beats": [
   {
    "label": "不止砂和泥",
    "text": "土壤还包含不同分解阶段的有机物。",
    "visual": "grid",
    "value": [
     "矿物颗粒",
     "有机残体",
     "水气"
    ]
   },
   {
    "label": "生命原料",
    "text": "有机质为许多土壤微生物提供碳源。",
    "visual": "flow",
    "value": [
     "有机物",
     "微生物"
    ]
   },
   {
    "label": "养分储存",
    "text": "有机物中的部分养分在分解后可释放给植物利用。",
    "visual": "timeline",
    "value": [
     "植物残体",
     "分解",
     "养分释放"
    ]
   },
   {
    "label": "水肥保持",
    "text": "不同有机质形态还会影响土壤保持水分和养分的能力。",
    "visual": "diagram",
    "value": [
     "有机颗粒",
     "水分",
     "养分"
    ]
   },
   {
    "label": "来源多样",
    "text": "根系、落叶、覆盖作物等都能提供有机输入。",
    "visual": "grid",
    "value": [
     "根系",
     "落叶",
     "覆盖作物"
    ]
   },
   {
    "label": "结论",
    "text": "土壤既是支撑植物的材料，也是一套活动的生态系统。",
    "visual": "compare",
    "value": [
     "矿物骨架",
     "生命活动"
    ]
   }
  ]
 },
 {
  "id": "nature2-020",
  "title": "河狸搭一个水坝，为什么会改变许多动物的生活？",
  "category": "野生生态",
  "style": "botanic",
  "source": {
   "title": "美国鱼类及野生动物管理局：河狸恢复指南",
   "url": "https://www.fws.gov/media/beaver-restoration-guidebook"
  },
  "beats": [
   {
    "label": "不起眼的水坝",
    "text": "树枝和泥土搭起的水坝，可能改变一片湿地。",
    "visual": "diagram",
    "value": [
     "河狸",
     "树枝",
     "水坝"
    ]
   },
   {
    "label": "减慢水流",
    "text": "河狸水坝阻碍部分水流并增加上游蓄水。",
    "visual": "flow",
    "value": [
     "溪流",
     "水坝",
     "水塘"
    ]
   },
   {
    "label": "新的环境",
    "text": "形成深浅不同、水流速度不同的区域。",
    "visual": "grid",
    "value": [
     "水塘",
     "浅水",
     "湿地边缘"
    ]
   },
   {
    "label": "生物定居",
    "text": "水禽、昆虫、两栖动物或鱼类可能获得新栖息地。",
    "visual": "diagram",
    "value": [
     "昆虫",
     "蛙",
     "鱼",
     "水鸟"
    ]
   },
   {
    "label": "并非处处合适",
    "text": "水坝也可能与道路、农田等人类使用发生冲突。",
    "visual": "compare",
    "value": [
     "生态栖息地",
     "人类用地"
    ]
   },
   {
    "label": "结论",
    "text": "河狸通过改变环境结构而影响许多其他物种。",
    "visual": "cycle",
    "value": [
     "筑坝",
     "蓄水",
     "生态变化"
    ]
   }
  ]
 },
 {
  "id": "nature2-021",
  "title": "帝王蝶的幼虫为什么离不开乳草？",
  "category": "野生生态",
  "style": "botanic",
  "source": {
   "title": "美国鱼类及野生动物管理局：帝王蝶",
   "url": "https://www.fws.gov/species/monarch-danaus-plexippus"
  },
  "beats": [
   {
    "label": "蝴蝶找植物",
    "text": "成年帝王蝶访花取蜜，幼虫需要的食物却更专一。",
    "visual": "compare",
    "value": [
     "成年蝶",
     "幼虫"
    ]
   },
   {
    "label": "产卵位置",
    "text": "雌蝶在适宜的乳草植物上产卵。",
    "visual": "diagram",
    "value": [
     "乳草叶",
     "蝶卵"
    ]
   },
   {
    "label": "幼虫取食",
    "text": "帝王蝶幼虫依赖乳草作为主要食物。",
    "visual": "flow",
    "value": [
     "乳草",
     "幼虫",
     "营养"
    ]
   },
   {
    "label": "特殊化学物质",
    "text": "幼虫能从乳草积累一些可能令捕食者不适的物质。",
    "visual": "diagram",
    "value": [
     "乳草化合物",
     "幼虫"
    ]
   },
   {
    "label": "变态发育",
    "text": "幼虫逐渐长大，化蛹后变为成蝶。",
    "visual": "cycle",
    "value": [
     "卵",
     "幼虫",
     "蛹",
     "成蝶"
    ]
   },
   {
    "label": "结论",
    "text": "保留合适的幼虫寄主植物，对帝王蝶延续很重要。",
    "visual": "plant",
    "value": [
     "乳草",
     "幼虫",
     "下一代"
    ]
   }
  ]
 },
 {
  "id": "nature2-022",
  "title": "海里的鲑鱼，怎么能把营养带进森林？",
  "category": "野生生态",
  "style": "botanic",
  "source": {
   "title": "美国鱼类及野生动物管理局：鱼和树的联系",
   "url": "https://www.fws.gov/story/quiet-love-affair-between-fish-and-trees"
  },
  "beats": [
   {
    "label": "海洋与树林",
    "text": "海水中的养分如何出现在河岸植物里？",
    "visual": "diagram",
    "value": [
     "海洋",
     "河流",
     "森林"
    ]
   },
   {
    "label": "海中生长",
    "text": "许多鲑鱼在海洋取食、生长并积累营养。",
    "visual": "timeline",
    "value": [
     "幼鱼",
     "海洋生长",
     "成鱼"
    ]
   },
   {
    "label": "回到淡水",
    "text": "成熟后，洄游鲑鱼进入淡水河流繁殖。",
    "visual": "flow",
    "value": [
     "海洋",
     "河口",
     "上游"
    ]
   },
   {
    "label": "跨陆水传递",
    "text": "鲑鱼的遗体、掠食者搬运等途径可传播有机物。",
    "visual": "diagram",
    "value": [
     "鱼体",
     "捕食动物",
     "河岸"
    ]
   },
   {
    "label": "营养进入土壤",
    "text": "分解产生的海洋来源营养可部分被河岸植物利用。",
    "visual": "flow",
    "value": [
     "鱼体养分",
     "土壤",
     "树根"
    ]
   },
   {
    "label": "结论",
    "text": "迁徙动物能够把海洋和陆地生态系统联系起来。",
    "visual": "cycle",
    "value": [
     "海洋",
     "鲑鱼",
     "森林"
    ]
   }
  ]
 },
 {
  "id": "nature2-023",
  "title": "会干掉的小水塘，为什么反而适合一些蛙类？",
  "category": "野生生态",
  "style": "botanic",
  "source": {
   "title": "美国鱼类及野生动物管理局：季节湿地",
   "url": "https://www.fws.gov/story/prime-real-estate-frogs-and-friends"
  },
  "beats": [
   {
    "label": "短命水塘",
    "text": "春天有水，夏季可能干涸的小水塘有什么价值？",
    "visual": "compare",
    "value": [
     "春季水塘",
     "干涸地面"
    ]
   },
   {
    "label": "季节蓄水",
    "text": "积雪融化、降雨等可形成季节性林地小湿地。",
    "visual": "flow",
    "value": [
     "融雪",
     "雨水",
     "浅水塘"
    ]
   },
   {
    "label": "鱼不易常驻",
    "text": "周期性干涸会限制鱼类长期生活。",
    "visual": "diagram",
    "value": [
     "浅水塘",
     "干涸",
     "鱼类限制"
    ]
   },
   {
    "label": "繁殖机会",
    "text": "部分蛙和蝾螈选择这类水塘产卵。",
    "visual": "cycle",
    "value": [
     "卵",
     "幼体",
     "成体"
    ]
   },
   {
    "label": "赶上季节",
    "text": "幼体要在环境合适时完成必要的发育。",
    "visual": "timeline",
    "value": [
     "春季蓄水",
     "幼体生长",
     "干涸"
    ]
   },
   {
    "label": "结论",
    "text": "季节性湿地的暂时性，恰好塑造了独特栖息条件。",
    "visual": "compare",
    "value": [
     "永久水体",
     "季节性水塘"
    ]
   }
  ]
 },
 {
  "id": "nature2-024",
  "title": "林蛙为什么能忍受冬天体内部分水结冰？",
  "category": "野生生态",
  "style": "orbit",
  "source": {
   "title": "美国鱼类及野生动物管理局：动物特殊适应",
   "url": "https://www.fws.gov/story/wildlife-stories-sound-fake-are-totally-true"
  },
  "beats": [
   {
    "label": "像冰块的蛙",
    "text": "北方林蛙能忍受一定程度的身体冻结。",
    "visual": "compare",
    "value": [
     "活跃林蛙",
     "冻结状态"
    ]
   },
   {
    "label": "寒冷来临",
    "text": "降温能启动林蛙的特殊生理反应。",
    "visual": "timeline",
    "value": [
     "气温下降",
     "生理反应",
     "冬季"
    ]
   },
   {
    "label": "糖分保护",
    "text": "体内葡萄糖提高，帮助保护细胞和组织免受冻结损伤。",
    "visual": "diagram",
    "value": [
     "葡萄糖",
     "细胞",
     "保护"
    ]
   },
   {
    "label": "不是全部结冰",
    "text": "部分体水冻结，细胞内部冻结通常需要避免。",
    "visual": "compare",
    "value": [
     "细胞外冰",
     "细胞内部"
    ]
   },
   {
    "label": "春季复苏",
    "text": "条件适宜时，林蛙可解冻并恢复活动。",
    "visual": "cycle",
    "value": [
     "冬季冻结",
     "升温",
     "活动"
    ]
   },
   {
    "label": "答案",
    "text": "独特的生理适应让林蛙耐冷，不代表所有蛙都能冻结。",
    "visual": "compare",
    "value": [
     "林蛙适应",
     "一般两栖动物"
    ]
   }
  ]
 },
 {
  "id": "nature2-025",
  "title": "牡蛎为什么能够帮助过滤海水？",
  "category": "野生生态",
  "style": "blueprint",
  "source": {
   "title": "美国国家海洋与大气管理局：河口物种资料",
   "url": "https://coast.noaa.gov/data/estuaries/pdf/species-profiles.pdf#page=11"
  },
  "beats": [
   {
    "label": "活的滤水器",
    "text": "牡蛎贴在礁体上，怎样得到食物？",
    "visual": "diagram",
    "value": [
     "牡蛎",
     "海水"
    ]
   },
   {
    "label": "海水进入",
    "text": "水流经过牡蛎的鳃。",
    "visual": "flow",
    "value": [
     "悬浮颗粒",
     "入水",
     "鳃"
    ]
   },
   {
    "label": "捕获颗粒",
    "text": "牡蛎可从水中获取部分浮游藻类等悬浮颗粒。",
    "visual": "diagram",
    "value": [
     "鳃",
     "浮游藻类",
     "食物"
    ]
   },
   {
    "label": "水流离开",
    "text": "过滤后的水流回周围，而部分颗粒被利用。",
    "visual": "flow",
    "value": [
     "过滤",
     "摄食",
     "出水"
    ]
   },
   {
    "label": "礁体群落",
    "text": "成片牡蛎构成礁体，也可为别的动物提供栖息空间。",
    "visual": "grid",
    "value": [
     "牡蛎",
     "蟹",
     "小鱼"
    ]
   },
   {
    "label": "结论",
    "text": "牡蛎获取食物的过程，也能影响海水里的悬浮颗粒。",
    "visual": "compare",
    "value": [
     "含颗粒海水",
     "过滤过程"
    ]
   }
  ]
 }
];
