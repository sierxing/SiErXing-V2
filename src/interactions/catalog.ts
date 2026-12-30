// 交互库的目录。界面上每个能点、能填、会变的地方，都要是这里的一种。
// 先看用户要干什么，再找对得上的那一句 when。两句都像，挑说得更具体的；还分不出，挑靠前的，动静小。
// 零件放在同一个文件夹，文件名就是这里的名字。这里没有的，先做样例给用户看，点头了再加进来。
// 每一种怎么动、能点的样例，在知识库「交互的基本设定」。
export const INTERACTIONS = {
  // 能点的东西都自带，不用认
  press: { name: "按钮", when: "能按的东西，按下去陷一点" },
  hover: { name: "鼠标停上去", when: "电脑上，鼠标停上去变深一点" },
  keyboard: { name: "用键盘走", when: "用 Tab 和方向键走，框直接跳过去" },
  "rapid-tap": { name: "连着点好几下", when: "连着点好几下，不排队" },

  // 点一下就办完
  tick: { name: "打勾", when: "单独勾掉一件" },
  copied: { name: "复制好了", when: "复制这类小事，按钮上说一声就行" },
  switch: { name: "开关", when: "打开或关掉一个设置" },
  pick: { name: "几个里选一个", when: "几个里挑一个，五个以内，全摆出来" },
  select: { name: "下拉选", when: "几个里挑一个，六到二十个，收起来" },
  turn: { name: "自己露出按钮", when: "一张卡片上能改的就两三件" },
  menu: { name: "小菜单", when: "一个按钮后面还有几个动作，点右键也算" },

  // 就在这里多看一点
  tooltip: { name: "小说明", when: "一个词不懂，一两句能说清" },
  fold: { name: "展开和收起", when: "一行下面还有几句、几件" },
  "read-more": { name: "展开全文", when: "一段话太长，先露开头" },
  "show-more": { name: "多看几个", when: "一长串，先露几个" },
  stack: { name: "一叠摊开", when: "同类的好几份，平时叠在一起" },
  folder: { name: "收藏夹打开", when: "好几样装在一个夹子里，打开看看再回来" },
  "nested-list": { name: "一层套一层", when: "目录那样，一级套着一级" },
  "map-open": { name: "图上长出下一层", when: "图上的一格，下面还有几样" },
  photo: { name: "点图看大图", when: "一张图看不清" },
  zoom: { name: "放大一张图", when: "一张图看不清，还要再放大" },

  // 去看别的
  "jump-to": { name: "跳到那一段", when: "同一篇里，跳到另一段" },
  tabs: { name: "同一层换着看", when: "几处地位一样，随便换着看，比如这周和上周" },
  steps: { name: "上一步、下一步", when: "有先后，一步接一步" },
  "next-card": { name: "换下一张", when: "一张一张过，看完换下一张" },
  "side-panel": { name: "旁边推开一栏", when: "看着它，接着做这一页的事" },
  dialog: { name: "弹窗", when: "停下来做个决定，或者删了就找不回来，先问一句" },
  sheet: { name: "手机上从下面出来的", when: "手机上，用它代替弹窗" },
  enter: { name: "点一块，进到里面", when: "内容多，要占满一整页" },
  solo: { name: "只留一件事", when: "只留手上这一件，别的先藏起来" },
  resume: { name: "回到刚才读到的地方", when: "关掉以后再打开" },

  // 要他写、要他给
  field: { name: "填写", when: "写几个字" },
  ask: { name: "按钮变成问题", when: "加一样东西，得先问一句" },
  suggest: { name: "边打边出候选", when: "二十个以上里挑，打几个字就找到" },
  rename: { name: "当场改名字", when: "改一个已经有的词" },
  autosave: { name: "自己存", when: "写一大段，边写边存" },
  date: { name: "选日期", when: "定一个日子" },
  stepper: { name: "加减数字", when: "数要准，点几下就到" },
  slider: { name: "滑杆", when: "凭感觉调一个大概的数" },
  "drop-file": { name: "拖文件进来", when: "给一个文件，拖进来或者点着选" },
  highlight: { name: "划线", when: "在文章里标出一句" },

  // 一串东西变了
  add: { name: "加一条", when: "多了一条" },
  "first-item": { name: "有了第一条", when: "本来是空的，有了第一条" },
  remove: { name: "删一条，还能反悔", when: "少了一条，还能放回来" },
  undo: { name: "撤销和重做", when: "撤掉刚才那一下，不管是什么，按 Ctrl Z 也行" },
  reorder: { name: "拖着换位置", when: "自己拖着排" },
  group: { name: "拖到一起", when: "拖到一起收成一组，或者从里面拿出来" },
  size: { name: "换大小", when: "一张卡片想多看一点，或者少看一点" },
  sort: { name: "先后变了", when: "程序重新排了先后" },
  filter: { name: "边找边变少", when: "只看其中一部分，点条件或者打字" },
  "multi-select": { name: "选几个一起处理", when: "选好几条一起处理" },

  // 要等
  // 一秒内就好：什么都不显示
  placeholder: { name: "内容还没到", when: "打开时，内容还没到" },
  working: { name: "等几秒", when: "点了以后，等十秒以内" },
  "ai-write": { name: "AI 一句一句写", when: "AI 的回答，写一句出一句" },
  background: { name: "要等很久", when: "等十秒以上，先去做别的，好了在角上说" },
  retry: { name: "没成功", when: "没成功" },

  // 要告诉他一声
  // 画面上已经看得出来：不用另外说
  toast: { name: "提示一句", when: "他刚点的，画面上看不出来" },
  "ai-change": { name: "AI 改了哪里", when: "AI 替他改了东西" },
  "remote-change": { name: "别的设备改了", when: "他在别的设备上改的" },
  notice: { name: "来了通知", when: "他没在等的事，比如日子快到了" },
  offline: { name: "断网，又连上", when: "网断了，或者又连上了" },
  hint: { name: "用到时才提示", when: "第一次碰到，不知道怎么用" },

  // 往前走了
  progress: { name: "数字和进度变了", when: "数字、进度条往前走" },
  "chart-change": { name: "图里的数变了", when: "柱子、折线变了" },
  "done-one": { name: "做完一件", when: "照着顺序做，勾掉这件，接着做下一件" },
  "done-day": { name: "今天的都做完了", when: "勾掉的是今天最后一件" },
  "done-stage": { name: "走完一大步", when: "走完一大步，几周才一次" },
  "move-later": { name: "今天没做完", when: "今天做不完，挪到明天" },

  // 手机上用手划
  "swipe-row": { name: "往左滑一行", when: "一行还能做别的事" },
  "swipe-back": { name: "从边上滑回去", when: "返回上一页" },
  "long-press": { name: "长按", when: "按住，叫出更多动作" },
  "pull-refresh": { name: "往下拉，看有没有新的", when: "往下拉，看有没有新的" },

  // 整个应用
  "app-open": { name: "打开应用", when: "打开应用、切回来" },
  command: { name: "快捷命令框", when: "不用鼠标，直接打字找" },
  sidebar: { name: "侧栏收窄", when: "侧栏收窄、放宽" },
  resize: { name: "拖中间的线", when: "左右两栏，自己定各占多宽" },
  "window-size": { name: "窗口变大变小", when: "拉窗口、放到最大、分半屏" },
  "sidebar-add": { name: "左边多出一项", when: "侧栏里多了一个功能" },
  theme: { name: "白天换到夜晚", when: "白天换到夜晚" },
} satisfies Record<string, { name: string; when: string }>;

export type InteractionName = keyof typeof INTERACTIONS;
