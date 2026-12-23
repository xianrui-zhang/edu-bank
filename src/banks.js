/* edu-bank 内置题库（唯一事实来源，pvz-web 经 link 引用本包）
 *
 * 版本约定：语文=人教版（统编版）、数学=北师大版、英语=外研版；如有更新版教材以最新版为准。
 * 结构：学科 → edition 元信息 + 内容按「年级 → 册别」组织（up=上册 / down=下册 / common=两册通用）。
 * 数学知识点目录：math.catalog，kp 按前缀匹配映射到 年级/册别/单元，出题引擎按它过滤册别。
 * 加题前先确认知识点落在哪个版本、哪个年级、哪一册，再写入对应位置；
 * 不确定单元归属的题，先查教材目录再入库，禁止凭印象挂 kp。
 */

const BANKS = {
  "pinyin": {
    "edition": "人教版",
    "grade": 1,
    "volume": "up",
    "note": "汉语拼音集中在一年级上册，无下册内容",
    "shengmu": [
      "b",
      "p",
      "m",
      "f",
      "d",
      "t",
      "n",
      "l",
      "g",
      "k",
      "h",
      "j",
      "q",
      "x",
      "zh",
      "ch",
      "sh",
      "r",
      "z",
      "c",
      "s",
      "y",
      "w"
    ],
    "yunmu_single": [
      "a",
      "o",
      "e",
      "i",
      "u",
      "ü"
    ],
    "yunmu_compound": [
      "ai",
      "ei",
      "ui",
      "ao",
      "ou",
      "iu",
      "ie",
      "üe",
      "er",
      "an",
      "en",
      "in",
      "un",
      "ün",
      "ang",
      "eng",
      "ing",
      "ong"
    ],
    "zhengti": [
      "zhi",
      "chi",
      "shi",
      "ri",
      "zi",
      "ci",
      "si",
      "yi",
      "wu",
      "yu",
      "ye",
      "yue",
      "yuan",
      "yin",
      "yun",
      "ying"
    ],
    "koujue": {
      "sanpin": "三拼音节口诀：声轻介快韵母响，三音连读很顺当。",
      "liangpin": "两拼音节口诀：前音轻短后音重，两音相连猛一碰。",
      "zhengti": "整体认读音节口诀：整体认读一口气，不用拼读直接记。",
      "biaodiao": "标调口诀：有 a 不放过，没 a 找 o、e，i、u 并列标在后。"
    },
    "chars": [
      {
        "h": "花",
        "p": "huā"
      },
      {
        "h": "鸟",
        "p": "niǎo"
      },
      {
        "h": "水",
        "p": "shuǐ"
      },
      {
        "h": "山",
        "p": "shān"
      },
      {
        "h": "火",
        "p": "huǒ"
      },
      {
        "h": "木",
        "p": "mù"
      },
      {
        "h": "天",
        "p": "tiān"
      },
      {
        "h": "地",
        "p": "dì"
      },
      {
        "h": "人",
        "p": "rén"
      },
      {
        "h": "口",
        "p": "kǒu"
      },
      {
        "h": "目",
        "p": "mù"
      },
      {
        "h": "耳",
        "p": "ěr"
      },
      {
        "h": "手",
        "p": "shǒu"
      },
      {
        "h": "足",
        "p": "zú"
      },
      {
        "h": "日",
        "p": "rì"
      },
      {
        "h": "月",
        "p": "yuè"
      },
      {
        "h": "星",
        "p": "xīng"
      },
      {
        "h": "云",
        "p": "yún"
      },
      {
        "h": "雨",
        "p": "yǔ"
      },
      {
        "h": "风",
        "p": "fēng"
      },
      {
        "h": "春",
        "p": "chūn"
      },
      {
        "h": "夏",
        "p": "xià"
      },
      {
        "h": "秋",
        "p": "qiū"
      },
      {
        "h": "冬",
        "p": "dōng"
      },
      {
        "h": "书",
        "p": "shū"
      },
      {
        "h": "笔",
        "p": "bǐ"
      },
      {
        "h": "马",
        "p": "mǎ"
      },
      {
        "h": "牛",
        "p": "niú"
      },
      {
        "h": "羊",
        "p": "yáng"
      },
      {
        "h": "兔",
        "p": "tù"
      },
      {
        "h": "鱼",
        "p": "yú"
      },
      {
        "h": "虫",
        "p": "chóng"
      },
      {
        "h": "红",
        "p": "hóng"
      },
      {
        "h": "绿",
        "p": "lǜ"
      },
      {
        "h": "蓝",
        "p": "lán"
      },
      {
        "h": "黄",
        "p": "huáng"
      },
      {
        "h": "大",
        "p": "dà"
      },
      {
        "h": "小",
        "p": "xiǎo"
      },
      {
        "h": "多",
        "p": "duō"
      },
      {
        "h": "少",
        "p": "shǎo"
      },
      {
        "h": "高",
        "p": "gāo"
      },
      {
        "h": "矮",
        "p": "ǎi"
      },
      {
        "h": "快",
        "p": "kuài"
      },
      {
        "h": "慢",
        "p": "màn"
      },
      {
        "h": "吃",
        "p": "chī"
      },
      {
        "h": "喝",
        "p": "hē"
      },
      {
        "h": "跑",
        "p": "pǎo"
      },
      {
        "h": "跳",
        "p": "tiào"
      },
      {
        "h": "飞",
        "p": "fēi"
      },
      {
        "h": "游",
        "p": "yóu"
      },
      {
        "h": "笑",
        "p": "xiào"
      },
      {
        "h": "哭",
        "p": "kū"
      },
      {
        "h": "家",
        "p": "jiā"
      },
      {
        "h": "校",
        "p": "xiào"
      },
      {
        "h": "师",
        "p": "shī"
      },
      {
        "h": "友",
        "p": "yǒu"
      },
      {
        "h": "早",
        "p": "zǎo"
      },
      {
        "h": "晚",
        "p": "wǎn"
      },
      {
        "h": "好",
        "p": "hǎo"
      },
      {
        "h": "新",
        "p": "xīn"
      }
    ]
  },
  "english": {
    "edition": "外研版",
    "note": "词汇按年级内顺序对半分入上/下册，待逐词校准外研版教材模块",
    "words": {
      "1": {
        "up": [
          {
            "en": "cat",
            "zh": "猫"
          },
          {
            "en": "dog",
            "zh": "狗"
          },
          {
            "en": "bird",
            "zh": "鸟"
          },
          {
            "en": "fish",
            "zh": "鱼"
          },
          {
            "en": "apple",
            "zh": "苹果"
          },
          {
            "en": "egg",
            "zh": "鸡蛋"
          },
          {
            "en": "book",
            "zh": "书"
          },
          {
            "en": "pen",
            "zh": "钢笔"
          },
          {
            "en": "hello",
            "zh": "你好"
          },
          {
            "en": "goodbye",
            "zh": "再见"
          },
          {
            "en": "ear",
            "zh": "耳朵"
          },
          {
            "en": "mouth",
            "zh": "嘴巴"
          },
          {
            "en": "nose",
            "zh": "鼻子"
          },
          {
            "en": "face",
            "zh": "脸"
          },
          {
            "en": "foot",
            "zh": "脚"
          },
          {
            "en": "leg",
            "zh": "腿"
          }
        ],
        "down": [
          {
            "en": "one",
            "zh": "一"
          },
          {
            "en": "two",
            "zh": "二"
          },
          {
            "en": "red",
            "zh": "红色"
          },
          {
            "en": "blue",
            "zh": "蓝色"
          },
          {
            "en": "big",
            "zh": "大的"
          },
          {
            "en": "small",
            "zh": "小的"
          },
          {
            "en": "hand",
            "zh": "手"
          },
          {
            "en": "eye",
            "zh": "眼睛"
          },
          {
            "en": "yes",
            "zh": "是"
          },
          {
            "en": "no",
            "zh": "不"
          },
          {
            "en": "thanks",
            "zh": "谢谢"
          },
          {
            "en": "sorry",
            "zh": "对不起"
          },
          {
            "en": "hot",
            "zh": "热的"
          },
          {
            "en": "cold",
            "zh": "冷的"
          },
          {
            "en": "new",
            "zh": "新的"
          },
          {
            "en": "old",
            "zh": "老的"
          }
        ]
      },
      "2": {
        "up": [
          {
            "en": "sun",
            "zh": "太阳"
          },
          {
            "en": "moon",
            "zh": "月亮"
          },
          {
            "en": "star",
            "zh": "星星"
          },
          {
            "en": "tree",
            "zh": "树"
          },
          {
            "en": "flower",
            "zh": "花"
          },
          {
            "en": "water",
            "zh": "水"
          },
          {
            "en": "milk",
            "zh": "牛奶"
          },
          {
            "en": "rice",
            "zh": "米饭"
          },
          {
            "en": "three",
            "zh": "三"
          },
          {
            "en": "book",
            "zh": "书"
          },
          {
            "en": "bag",
            "zh": "书包"
          },
          {
            "en": "pencil",
            "zh": "铅笔"
          },
          {
            "en": "ruler",
            "zh": "尺子"
          },
          {
            "en": "desk",
            "zh": "书桌"
          },
          {
            "en": "chair",
            "zh": "椅子"
          }
        ],
        "down": [
          {
            "en": "four",
            "zh": "四"
          },
          {
            "en": "five",
            "zh": "五"
          },
          {
            "en": "six",
            "zh": "六"
          },
          {
            "en": "green",
            "zh": "绿色"
          },
          {
            "en": "yellow",
            "zh": "黄色"
          },
          {
            "en": "run",
            "zh": "跑"
          },
          {
            "en": "jump",
            "zh": "跳"
          },
          {
            "en": "family",
            "zh": "家庭"
          },
          {
            "en": "mother",
            "zh": "妈妈"
          },
          {
            "en": "father",
            "zh": "爸爸"
          },
          {
            "en": "sister",
            "zh": "姐妹"
          },
          {
            "en": "brother",
            "zh": "兄弟"
          },
          {
            "en": "friend",
            "zh": "朋友"
          },
          {
            "en": "play",
            "zh": "玩"
          },
          {
            "en": "sing",
            "zh": "唱歌"
          }
        ]
      },
      "3": {
        "up": [
          {
            "en": "school",
            "zh": "学校"
          },
          {
            "en": "teacher",
            "zh": "老师"
          },
          {
            "en": "student",
            "zh": "学生"
          },
          {
            "en": "friend",
            "zh": "朋友"
          },
          {
            "en": "seven",
            "zh": "七"
          },
          {
            "en": "eight",
            "zh": "八"
          },
          {
            "en": "nine",
            "zh": "九"
          },
          {
            "en": "ten",
            "zh": "十"
          },
          {
            "en": "morning",
            "zh": "早晨"
          },
          {
            "en": "afternoon",
            "zh": "下午"
          },
          {
            "en": "evening",
            "zh": "傍晚"
          },
          {
            "en": "classroom",
            "zh": "教室"
          },
          {
            "en": "blackboard",
            "zh": "黑板"
          },
          {
            "en": "eraser",
            "zh": "橡皮"
          },
          {
            "en": "lesson",
            "zh": "课程"
          }
        ],
        "down": [
          {
            "en": "tiger",
            "zh": "老虎"
          },
          {
            "en": "monkey",
            "zh": "猴子"
          },
          {
            "en": "rabbit",
            "zh": "兔子"
          },
          {
            "en": "horse",
            "zh": "马"
          },
          {
            "en": "breakfast",
            "zh": "早餐"
          },
          {
            "en": "lunch",
            "zh": "午餐"
          },
          {
            "en": "spring",
            "zh": "春天"
          },
          {
            "en": "winter",
            "zh": "冬天"
          },
          {
            "en": "elephant",
            "zh": "大象"
          },
          {
            "en": "lion",
            "zh": "狮子"
          },
          {
            "en": "panda",
            "zh": "熊猫"
          },
          {
            "en": "zoo",
            "zh": "动物园"
          },
          {
            "en": "swim",
            "zh": "游泳"
          },
          {
            "en": "ride",
            "zh": "骑"
          },
          {
            "en": "draw",
            "zh": "画画"
          }
        ]
      },
      "4": {
        "up": [
          {
            "en": "garden",
            "zh": "花园"
          },
          {
            "en": "kitchen",
            "zh": "厨房"
          },
          {
            "en": "window",
            "zh": "窗户"
          },
          {
            "en": "birthday",
            "zh": "生日"
          },
          {
            "en": "eleven",
            "zh": "十一"
          },
          {
            "en": "twelve",
            "zh": "十二"
          },
          {
            "en": "twenty",
            "zh": "二十"
          },
          {
            "en": "thirty",
            "zh": "三十"
          },
          {
            "en": "bedroom",
            "zh": "卧室"
          },
          {
            "en": "bathroom",
            "zh": "浴室"
          },
          {
            "en": "computer",
            "zh": "电脑"
          },
          {
            "en": "phone",
            "zh": "电话"
          },
          {
            "en": "forty",
            "zh": "四十"
          },
          {
            "en": "fifty",
            "zh": "五十"
          },
          {
            "en": "sixty",
            "zh": "六十"
          }
        ],
        "down": [
          {
            "en": "Monday",
            "zh": "星期一"
          },
          {
            "en": "Sunday",
            "zh": "星期日"
          },
          {
            "en": "autumn",
            "zh": "秋天"
          },
          {
            "en": "summer",
            "zh": "夏天"
          },
          {
            "en": "banana",
            "zh": "香蕉"
          },
          {
            "en": "grape",
            "zh": "葡萄"
          },
          {
            "en": "weather",
            "zh": "天气"
          },
          {
            "en": "cloudy",
            "zh": "多云的"
          },
          {
            "en": "Tuesday",
            "zh": "星期二"
          },
          {
            "en": "Thursday",
            "zh": "星期四"
          },
          {
            "en": "Friday",
            "zh": "星期五"
          },
          {
            "en": "Saturday",
            "zh": "星期六"
          },
          {
            "en": "pear",
            "zh": "梨"
          },
          {
            "en": "peach",
            "zh": "桃子"
          },
          {
            "en": "windy",
            "zh": "有风的"
          }
        ]
      },
      "5": {
        "up": [
          {
            "en": "library",
            "zh": "图书馆"
          },
          {
            "en": "hospital",
            "zh": "医院"
          },
          {
            "en": "cinema",
            "zh": "电影院"
          },
          {
            "en": "station",
            "zh": "车站"
          },
          {
            "en": "February",
            "zh": "二月"
          },
          {
            "en": "August",
            "zh": "八月"
          },
          {
            "en": "December",
            "zh": "十二月"
          },
          {
            "en": "airport",
            "zh": "机场"
          },
          {
            "en": "museum",
            "zh": "博物馆"
          },
          {
            "en": "restaurant",
            "zh": "餐馆"
          },
          {
            "en": "supermarket",
            "zh": "超市"
          },
          {
            "en": "weekend",
            "zh": "周末"
          },
          {
            "en": "plan",
            "zh": "计划"
          },
          {
            "en": "meeting",
            "zh": "会议"
          },
          {
            "en": "answer",
            "zh": "回答"
          },
          {
            "en": "strong",
            "zh": "强壮的"
          },
          {
            "en": "heavy",
            "zh": "重的"
          }
        ],
        "down": [
          {
            "en": "Wednesday",
            "zh": "星期三"
          },
          {
            "en": "vegetable",
            "zh": "蔬菜"
          },
          {
            "en": "tomato",
            "zh": "西红柿"
          },
          {
            "en": "potato",
            "zh": "土豆"
          },
          {
            "en": "chicken",
            "zh": "鸡肉"
          },
          {
            "en": "beautiful",
            "zh": "美丽的"
          },
          {
            "en": "interesting",
            "zh": "有趣的"
          },
          {
            "en": "chocolate",
            "zh": "巧克力"
          },
          {
            "en": "sandwich",
            "zh": "三明治"
          },
          {
            "en": "noodles",
            "zh": "面条"
          },
          {
            "en": "fruit",
            "zh": "水果"
          },
          {
            "en": "candy",
            "zh": "糖果"
          },
          {
            "en": "juice",
            "zh": "果汁"
          },
          {
            "en": "biscuit",
            "zh": "饼干"
          },
          {
            "en": "light",
            "zh": "轻的"
          },
          {
            "en": "easy",
            "zh": "容易的"
          },
          {
            "en": "cheap",
            "zh": "便宜的"
          }
        ]
      },
      "6": {
        "up": [
          {
            "en": "September",
            "zh": "九月"
          },
          {
            "en": "November",
            "zh": "十一月"
          },
          {
            "en": "university",
            "zh": "大学"
          },
          {
            "en": "science",
            "zh": "科学"
          },
          {
            "en": "history",
            "zh": "历史"
          },
          {
            "en": "music",
            "zh": "音乐"
          },
          {
            "en": "picnic",
            "zh": "野餐"
          },
          {
            "en": "January",
            "zh": "一月"
          },
          {
            "en": "March",
            "zh": "三月"
          },
          {
            "en": "April",
            "zh": "四月"
          },
          {
            "en": "May",
            "zh": "五月"
          },
          {
            "en": "June",
            "zh": "六月"
          },
          {
            "en": "July",
            "zh": "七月"
          },
          {
            "en": "October",
            "zh": "十月"
          },
          {
            "en": "student",
            "zh": "学生"
          }
        ],
        "down": [
          {
            "en": "holiday",
            "zh": "假期"
          },
          {
            "en": "umbrella",
            "zh": "雨伞"
          },
          {
            "en": "wallet",
            "zh": "钱包"
          },
          {
            "en": "mountain",
            "zh": "高山"
          },
          {
            "en": "island",
            "zh": "岛屿"
          },
          {
            "en": "delicious",
            "zh": "美味的"
          },
          {
            "en": "difficult",
            "zh": "困难的"
          },
          {
            "en": "rainy",
            "zh": "下雨的"
          },
          {
            "en": "snowy",
            "zh": "下雪的"
          },
          {
            "en": "river",
            "zh": "河流"
          },
          {
            "en": "forest",
            "zh": "森林"
          },
          {
            "en": "village",
            "zh": "村庄"
          },
          {
            "en": "excited",
            "zh": "兴奋的"
          },
          {
            "en": "careful",
            "zh": "小心的"
          },
          {
            "en": "cloud",
            "zh": "云"
          }
        ]
      }
    }
  },
  "math": {
    "edition": "北师大版",
    "koujue": {
      "chengfa": "乘法口诀示例：三七二十一，五八四十。",
      "chufa": "除法是乘法的逆运算：想\"几几得几\"来算除法。",
      "yunsuan": "四则运算顺序：先乘除后加减，有括号先算括号里的。"
    },
    "catalog": [
      {
        "kp": "10以内加减法",
        "grade": 1,
        "volume": "up",
        "unit": "加与减（一）"
      },
      {
        "kp": "比大小",
        "grade": 1,
        "volume": "up",
        "unit": "比较"
      },
      {
        "kp": "认识图形",
        "grade": 1,
        "volume": "up",
        "unit": "认识图形"
      },
      {
        "kp": "认识钟表",
        "grade": 1,
        "volume": "up",
        "unit": "认识钟表"
      },
      {
        "kp": "20以内加减法",
        "grade": 1,
        "volume": "up",
        "unit": "加与减（二）·进位加"
      },
      {
        "kp": "20以内加减法",
        "grade": 1,
        "volume": "down",
        "unit": "加与减（一）·退位减"
      },
      {
        "kp": "100以内数的认识",
        "grade": 1,
        "volume": "down",
        "unit": "生活中的数"
      },
      {
        "kp": "100以内加法",
        "grade": 1,
        "volume": "down",
        "unit": "加与减（二）"
      },
      {
        "kp": "100以内减法",
        "grade": 1,
        "volume": "down",
        "unit": "加与减（二）"
      },
      {
        "kp": "有趣的图形",
        "grade": 1,
        "volume": "down",
        "unit": "有趣的图形"
      },
      {
        "kp": "100以内加法",
        "grade": 2,
        "volume": "up",
        "unit": "加与减"
      },
      {
        "kp": "100以内减法",
        "grade": 2,
        "volume": "up",
        "unit": "加与减"
      },
      {
        "kp": "表内乘法",
        "grade": 2,
        "volume": "up",
        "unit": "数一数与乘法·乘法口诀"
      },
      {
        "kp": "表内除法",
        "grade": 2,
        "volume": "down",
        "unit": "除法"
      },
      {
        "kp": "生活中的大数",
        "grade": 2,
        "volume": "down",
        "unit": "生活中的大数"
      },
      {
        "kp": "万以内加减法",
        "grade": 2,
        "volume": "down",
        "unit": "加与减"
      },
      {
        "kp": "认识角",
        "grade": 2,
        "volume": "down",
        "unit": "认识图形"
      },
      {
        "kp": "两步混合运算",
        "grade": 3,
        "volume": "up",
        "unit": "混合运算"
      },
      {
        "kp": "四则混合运算",
        "grade": 3,
        "volume": "up",
        "unit": "混合运算"
      },
      {
        "kp": "万以内的加减法",
        "grade": 3,
        "volume": "up",
        "unit": "加与减"
      },
      {
        "kp": "周长",
        "grade": 3,
        "volume": "up",
        "unit": "周长"
      },
      {
        "kp": "认识小数",
        "grade": 3,
        "volume": "up",
        "unit": "认识小数"
      },
      {
        "kp": "两位数乘两位数",
        "grade": 3,
        "volume": "down",
        "unit": "乘法"
      },
      {
        "kp": "千克克吨",
        "grade": 3,
        "volume": "down",
        "unit": "千克、克、吨"
      },
      {
        "kp": "面积",
        "grade": 3,
        "volume": "down",
        "unit": "面积"
      },
      {
        "kp": "分数初步认识",
        "grade": 3,
        "volume": "down",
        "unit": "认识分数"
      },
      {
        "kp": "大数",
        "grade": 4,
        "volume": "up",
        "unit": "认识更大的数"
      },
      {
        "kp": "线与角",
        "grade": 4,
        "volume": "up",
        "unit": "线与角"
      },
      {
        "kp": "整数乘法",
        "grade": 4,
        "volume": "up",
        "unit": "乘法（三位数乘两位数）"
      },
      {
        "kp": "运算律",
        "grade": 4,
        "volume": "up",
        "unit": "运算律"
      },
      {
        "kp": "数量关系",
        "grade": 4,
        "volume": "up",
        "unit": "乘法（常见数量关系）"
      },
      {
        "kp": "简单应用题",
        "grade": 4,
        "volume": "up",
        "unit": "乘法（应用）"
      },
      {
        "kp": "小数加减法",
        "grade": 4,
        "volume": "down",
        "unit": "小数的意义和加减法"
      },
      {
        "kp": "小数乘法",
        "grade": 4,
        "volume": "down",
        "unit": "小数乘法"
      },
      {
        "kp": "三角形与四边形",
        "grade": 4,
        "volume": "down",
        "unit": "认识三角形和四边形"
      },
      {
        "kp": "认识方程",
        "grade": 4,
        "volume": "down",
        "unit": "认识方程"
      },
      {
        "kp": "观察物体",
        "grade": 4,
        "volume": "down",
        "unit": "观察物体"
      },
      {
        "kp": "平均数",
        "grade": 4,
        "volume": "down",
        "unit": "数据的表示和分析"
      },
      {
        "kp": "小数除法",
        "grade": 5,
        "volume": "up",
        "unit": "小数除法"
      },
      {
        "kp": "轴对称与平移",
        "grade": 5,
        "volume": "up",
        "unit": "轴对称和平移"
      },
      {
        "kp": "倍数与因数",
        "grade": 5,
        "volume": "up",
        "unit": "倍数与因数"
      },
      {
        "kp": "多边形面积",
        "grade": 5,
        "volume": "up",
        "unit": "多边形的面积"
      },
      {
        "kp": "分数的意义",
        "grade": 5,
        "volume": "up",
        "unit": "分数的意义"
      },
      {
        "kp": "可能性",
        "grade": 5,
        "volume": "up",
        "unit": "可能性"
      },
      {
        "kp": "分数加减法",
        "grade": 5,
        "volume": "down",
        "unit": "分数加减法"
      },
      {
        "kp": "分数乘法",
        "grade": 5,
        "volume": "down",
        "unit": "分数乘法"
      },
      {
        "kp": "分数除法",
        "grade": 5,
        "volume": "down",
        "unit": "分数除法"
      },
      {
        "kp": "长方体",
        "grade": 5,
        "volume": "down",
        "unit": "长方体（一）（二）"
      },
      {
        "kp": "用方程解决问题",
        "grade": 5,
        "volume": "down",
        "unit": "用方程解决问题"
      },
      {
        "kp": "确定位置",
        "grade": 5,
        "volume": "down",
        "unit": "确定位置"
      },
      {
        "kp": "圆",
        "grade": 6,
        "volume": "up",
        "unit": "圆"
      },
      {
        "kp": "分数混合运算",
        "grade": 6,
        "volume": "up",
        "unit": "分数混合运算"
      },
      {
        "kp": "百分数",
        "grade": 6,
        "volume": "up",
        "unit": "百分数"
      },
      {
        "kp": "比的认识",
        "grade": 6,
        "volume": "up",
        "unit": "比的认识"
      },
      {
        "kp": "数据处理",
        "grade": 6,
        "volume": "up",
        "unit": "数据处理"
      },
      {
        "kp": "圆柱与圆锥",
        "grade": 6,
        "volume": "down",
        "unit": "圆柱与圆锥"
      },
      {
        "kp": "比例",
        "grade": 6,
        "volume": "down",
        "unit": "比例"
      },
      {
        "kp": "正比例与反比例",
        "grade": 6,
        "volume": "down",
        "unit": "正比例与反比例"
      }
    ]
  },
  "chinese": {
    "edition": "人教版（统编版）",
    "note": "古诗词与文学常识按教材实际册别归位；通用语言能力类题型归 common（两册共用）",
    "grades": {
      "1": {
        "up": {
          "poems": [
            {
              "title": "咏鹅",
              "author": "骆宾王",
              "dynasty": "唐",
              "couplets": [
                [
                  "鹅，鹅，鹅",
                  "曲项向天歌"
                ],
                [
                  "白毛浮绿水",
                  "红掌拨清波"
                ]
              ]
            },
            {
              "title": "江南",
              "author": "汉乐府",
              "dynasty": "汉",
              "couplets": [
                [
                  "江南可采莲",
                  "莲叶何田田"
                ],
                [
                  "鱼戏莲叶间",
                  "鱼戏莲叶东"
                ]
              ]
            },
            {
              "title": "画",
              "author": "王维",
              "dynasty": "唐",
              "couplets": [
                [
                  "远看山有色",
                  "近听水无声"
                ],
                [
                  "春去花还在",
                  "人来鸟不惊"
                ]
              ]
            },
            {
              "title": "悯农（其二）",
              "author": "李绅",
              "dynasty": "唐",
              "couplets": [
                [
                  "锄禾日当午",
                  "汗滴禾下土"
                ],
                [
                  "谁知盘中餐",
                  "粒粒皆辛苦"
                ]
              ]
            },
            {
              "title": "古朗月行（节选）",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "小时不识月",
                  "呼作白玉盘"
                ],
                [
                  "又疑瑶台镜",
                  "飞在青云端"
                ]
              ]
            },
            {
              "title": "风",
              "author": "李峤",
              "dynasty": "唐",
              "couplets": [
                [
                  "解落三秋叶",
                  "能开二月花"
                ],
                [
                  "过江千尺浪",
                  "入竹万竿斜"
                ]
              ]
            }
          ]
        },
        "down": {
          "poems": [
            {
              "title": "春晓",
              "author": "孟浩然",
              "dynasty": "唐",
              "couplets": [
                [
                  "春眠不觉晓",
                  "处处闻啼鸟"
                ],
                [
                  "夜来风雨声",
                  "花落知多少"
                ]
              ]
            },
            {
              "title": "赠汪伦",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "李白乘舟将欲行",
                  "忽闻岸上踏歌声"
                ],
                [
                  "桃花潭水深千尺",
                  "不及汪伦送我情"
                ]
              ]
            },
            {
              "title": "静夜思",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "床前明月光",
                  "疑是地上霜"
                ],
                [
                  "举头望明月",
                  "低头思故乡"
                ]
              ]
            },
            {
              "title": "寻隐者不遇",
              "author": "贾岛",
              "dynasty": "唐",
              "couplets": [
                [
                  "松下问童子",
                  "言师采药去"
                ],
                [
                  "只在此山中",
                  "云深不知处"
                ]
              ]
            },
            {
              "title": "池上",
              "author": "白居易",
              "dynasty": "唐",
              "couplets": [
                [
                  "小娃撑小艇",
                  "偷采白莲回"
                ],
                [
                  "不解藏踪迹",
                  "浮萍一道开"
                ]
              ]
            },
            {
              "title": "小池",
              "author": "杨万里",
              "dynasty": "宋",
              "couplets": [
                [
                  "泉眼无声惜细流",
                  "树阴照水爱晴柔"
                ],
                [
                  "小荷才露尖尖角",
                  "早有蜻蜓立上头"
                ]
              ]
            },
            {
              "title": "画鸡",
              "author": "唐寅",
              "dynasty": "明",
              "couplets": [
                [
                  "头上红冠不用裁",
                  "满身雪白走将来"
                ],
                [
                  "平生不敢轻言语",
                  "一叫千门万户开"
                ]
              ]
            }
          ]
        },
        "common": {
          "antonyms": [
            {
              "q": "「大」的反义词是？",
              "a": "小",
              "ds": [
                "多",
                "长",
                "高"
              ]
            },
            {
              "q": "「多」的反义词是？",
              "a": "少",
              "ds": [
                "小",
                "短",
                "下"
              ]
            },
            {
              "q": "「上」的反义词是？",
              "a": "下",
              "ds": [
                "里",
                "后",
                "左"
              ]
            },
            {
              "q": "「长」的反义词是？",
              "a": "短",
              "ds": [
                "小",
                "低",
                "细"
              ]
            },
            {
              "q": "「高」的反义词是？",
              "a": "矮",
              "ds": [
                "下",
                "短",
                "小"
              ]
            },
            {
              "q": "「黑」的反义词是？",
              "a": "白",
              "ds": [
                "红",
                "亮",
                "黄"
              ]
            },
            {
              "q": "「开」的反义词是？",
              "a": "关",
              "ds": [
                "合",
                "停",
                "进"
              ]
            },
            {
              "q": "「来」的反义词是？",
              "a": "去",
              "ds": [
                "回",
                "走",
                "到"
              ]
            },
            {
              "q": "「天」的反义词是？",
              "a": "地",
              "ds": [
                "日",
                "云",
                "山"
              ]
            },
            {
              "q": "「快」的反义词是？",
              "a": "慢",
              "ds": [
                "静",
                "停",
                "小"
              ]
            },
            {
              "q": "「多」的反义词是？",
              "a": "少",
              "ds": [
                "减",
                "小",
                "无"
              ]
            },
            {
              "q": "「早」的反义词是？",
              "a": "晚",
              "ds": [
                "夜",
                "迟",
                "午"
              ]
            }
          ],
          "measures": [
            {
              "q": "一（　）鸟",
              "a": "只",
              "ds": [
                "朵",
                "条",
                "头"
              ]
            },
            {
              "q": "一（　）花",
              "a": "朵",
              "ds": [
                "只",
                "片",
                "条"
              ]
            },
            {
              "q": "一（　）鱼",
              "a": "条",
              "ds": [
                "只",
                "朵",
                "头"
              ]
            },
            {
              "q": "一（　）牛",
              "a": "头",
              "ds": [
                "匹",
                "条",
                "只"
              ]
            },
            {
              "q": "一（　）马",
              "a": "匹",
              "ds": [
                "头",
                "只",
                "条"
              ]
            },
            {
              "q": "一（　）树",
              "a": "棵",
              "ds": [
                "朵",
                "支",
                "座"
              ]
            },
            {
              "q": "一（　）山",
              "a": "座",
              "ds": [
                "棵",
                "条",
                "片"
              ]
            },
            {
              "q": "一（　）叶子",
              "a": "片",
              "ds": [
                "个",
                "条",
                "朵"
              ]
            },
            {
              "q": "一（　）星星",
              "a": "颗",
              "ds": [
                "个",
                "棵",
                "朵"
              ]
            },
            {
              "q": "一（　）书",
              "a": "本",
              "ds": [
                "支",
                "张",
                "个"
              ]
            },
            {
              "q": "一（　）铅笔",
              "a": "支",
              "ds": [
                "个",
                "张",
                "本"
              ]
            },
            {
              "q": "一（　）伞",
              "a": "把",
              "ds": [
                "个",
                "条",
                "张"
              ]
            }
          ]
        }
      },
      "2": {
        "up": {
          "poems": [
            {
              "title": "登鹳雀楼",
              "author": "王之涣",
              "dynasty": "唐",
              "couplets": [
                [
                  "白日依山尽",
                  "黄河入海流"
                ],
                [
                  "欲穷千里目",
                  "更上一层楼"
                ]
              ]
            },
            {
              "title": "望庐山瀑布",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "日照香炉生紫烟",
                  "遥看瀑布挂前川"
                ],
                [
                  "飞流直下三千尺",
                  "疑是银河落九天"
                ]
              ]
            },
            {
              "title": "夜宿山寺",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "危楼高百尺",
                  "手可摘星辰"
                ],
                [
                  "不敢高声语",
                  "恐惊天上人"
                ]
              ]
            },
            {
              "title": "敕勒歌",
              "author": "北朝民歌",
              "dynasty": "北朝",
              "couplets": [
                [
                  "敕勒川，阴山下",
                  "天似穹庐，笼盖四野"
                ],
                [
                  "天苍苍，野茫茫",
                  "风吹草低见牛羊"
                ]
              ]
            }
          ]
        },
        "down": {
          "poems": [
            {
              "title": "村居",
              "author": "高鼎",
              "dynasty": "清",
              "couplets": [
                [
                  "草长莺飞二月天",
                  "拂堤杨柳醉春烟"
                ],
                [
                  "儿童散学归来早",
                  "忙趁东风放纸鸢"
                ]
              ]
            },
            {
              "title": "咏柳",
              "author": "贺知章",
              "dynasty": "唐",
              "couplets": [
                [
                  "碧玉妆成一树高",
                  "万条垂下绿丝绦"
                ],
                [
                  "不知细叶谁裁出",
                  "二月春风似剪刀"
                ]
              ]
            },
            {
              "title": "赋得古原草送别（节选）",
              "author": "白居易",
              "dynasty": "唐",
              "couplets": [
                [
                  "离离原上草",
                  "一岁一枯荣"
                ],
                [
                  "野火烧不尽",
                  "春风吹又生"
                ]
              ]
            },
            {
              "title": "晓出净慈寺送林子方",
              "author": "杨万里",
              "dynasty": "宋",
              "couplets": [
                [
                  "毕竟西湖六月中",
                  "风光不与四时同"
                ],
                [
                  "接天莲叶无穷碧",
                  "映日荷花别样红"
                ]
              ]
            },
            {
              "title": "绝句",
              "author": "杜甫",
              "dynasty": "唐",
              "couplets": [
                [
                  "两个黄鹂鸣翠柳",
                  "一行白鹭上青天"
                ],
                [
                  "窗含西岭千秋雪",
                  "门泊东吴万里船"
                ]
              ]
            },
            {
              "title": "悯农（其一）",
              "author": "李绅",
              "dynasty": "唐",
              "couplets": [
                [
                  "春种一粒粟",
                  "秋收万颗子"
                ],
                [
                  "四海无闲田",
                  "农夫犹饿死"
                ]
              ]
            }
          ]
        },
        "common": {
          "synonyms": [
            {
              "q": "「美丽」的近义词是？",
              "a": "漂亮",
              "ds": [
                "丑陋",
                "普通",
                "难看"
              ]
            },
            {
              "q": "「认真」的近义词是？",
              "a": "仔细",
              "ds": [
                "马虎",
                "着急",
                "安静"
              ]
            },
            {
              "q": "「马上」的近义词是？",
              "a": "立刻",
              "ds": [
                "以后",
                "刚才",
                "每天"
              ]
            },
            {
              "q": "「高兴」的近义词是？",
              "a": "快乐"
            },
            {
              "q": "「著名」的近义词是？",
              "a": "有名"
            },
            {
              "q": "「常常」的近义词是？",
              "a": "经常"
            },
            {
              "q": "「帮忙」的近义词是？",
              "a": "帮助"
            },
            {
              "q": "「赶快」的近义词是？",
              "a": "连忙"
            }
          ],
          "antonyms": [
            {
              "q": "「容易」的反义词是？",
              "a": "困难",
              "ds": [
                "简单",
                "轻松",
                "方便"
              ]
            },
            {
              "q": "「温暖」的反义词是？",
              "a": "寒冷",
              "ds": [
                "凉快",
                "明亮",
                "炎热"
              ]
            },
            {
              "q": "「开始」的反义词是？",
              "a": "结束",
              "ds": [
                "继续",
                "进行",
                "准备"
              ]
            },
            {
              "q": "「危险」的反义词是？",
              "a": "安全"
            },
            {
              "q": "「仔细」的反义词是？",
              "a": "马虎"
            },
            {
              "q": "「成功」的反义词是？",
              "a": "失败"
            },
            {
              "q": "「光明」的反义词是？",
              "a": "黑暗"
            },
            {
              "q": "「保护」的反义词是？",
              "a": "破坏"
            }
          ],
          "idioms": [
            {
              "q": "守株待（　）",
              "a": "兔",
              "ds": [
                "马",
                "羊",
                "鸟"
              ]
            },
            {
              "q": "四面（　）方",
              "a": "八",
              "ds": [
                "六",
                "七",
                "九"
              ]
            },
            {
              "q": "（　）心协力",
              "a": "同",
              "ds": [
                "专",
                "齐",
                "用"
              ]
            },
            {
              "q": "把成语补充完整：一(　)一意",
              "a": "心"
            },
            {
              "q": "把成语补充完整：十(　)十美",
              "a": "全"
            },
            {
              "q": "把成语补充完整：万无一(　)",
              "a": "失"
            },
            {
              "q": "把成语补充完整：百(　)百中",
              "a": "发"
            },
            {
              "q": "把成语补充完整：九(　)一毛",
              "a": "牛"
            }
          ],
          "reading": [
            {
              "title": "小雨点",
              "passage": "春天到了，小雨点落在田野里，麦苗喝足了水，慢慢长高。小雨点落在花园里，花儿张开笑脸。小雨点落在池塘里，小鱼摇着尾巴游来游去。",
              "questions": [
                {
                  "q": "小雨点落在田野里，麦苗怎么样了？",
                  "a": "慢慢长高",
                  "ds": [
                    "睡着了",
                    "变成小鱼",
                    "飞上天空"
                  ]
                },
                {
                  "q": "小雨点落在花园里，花儿怎么样了？",
                  "a": "张开笑脸",
                  "ds": [
                    "低下头",
                    "结出果实",
                    "跑到池塘"
                  ]
                },
                {
                  "q": "小雨点落在池塘里，谁在游来游去？",
                  "a": "小鱼",
                  "ds": [
                    "麦苗",
                    "花儿",
                    "小鸟"
                  ]
                }
              ]
            }
          ]
        }
      },
      "3": {
        "up": {
          "poems": [
            {
              "title": "所见",
              "author": "袁枚",
              "dynasty": "清",
              "couplets": [
                [
                  "牧童骑黄牛",
                  "歌声振林樾"
                ],
                [
                  "意欲捕鸣蝉",
                  "忽然闭口立"
                ]
              ]
            },
            {
              "title": "山行",
              "author": "杜牧",
              "dynasty": "唐",
              "couplets": [
                [
                  "远上寒山石径斜",
                  "白云生处有人家"
                ],
                [
                  "停车坐爱枫林晚",
                  "霜叶红于二月花"
                ]
              ]
            },
            {
              "title": "夜书所见",
              "author": "叶绍翁",
              "dynasty": "宋",
              "couplets": [
                [
                  "萧萧梧叶送寒声",
                  "江上秋风动客情"
                ],
                [
                  "知有儿童挑促织",
                  "夜深篱落一灯明"
                ]
              ]
            },
            {
              "title": "望天门山",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "天门中断楚江开",
                  "碧水东流至此回"
                ],
                [
                  "两岸青山相对出",
                  "孤帆一片日边来"
                ]
              ]
            },
            {
              "title": "饮湖上初晴后雨",
              "author": "苏轼",
              "dynasty": "宋",
              "couplets": [
                [
                  "水光潋滟晴方好",
                  "山色空蒙雨亦奇"
                ],
                [
                  "欲把西湖比西子",
                  "淡妆浓抹总相宜"
                ]
              ]
            },
            {
              "title": "望洞庭",
              "author": "刘禹锡",
              "dynasty": "唐",
              "couplets": [
                [
                  "湖光秋月两相和",
                  "潭面无风镜未磨"
                ],
                [
                  "遥望洞庭山水翠",
                  "白银盘里一青螺"
                ]
              ]
            }
          ]
        },
        "down": {
          "poems": [
            {
              "title": "元日",
              "author": "王安石",
              "dynasty": "宋",
              "couplets": [
                [
                  "爆竹声中一岁除",
                  "春风送暖入屠苏"
                ],
                [
                  "千门万户曈曈日",
                  "总把新桃换旧符"
                ]
              ]
            },
            {
              "title": "清明",
              "author": "杜牧",
              "dynasty": "唐",
              "couplets": [
                [
                  "清明时节雨纷纷",
                  "路上行人欲断魂"
                ],
                [
                  "借问酒家何处有",
                  "牧童遥指杏花村"
                ]
              ]
            },
            {
              "title": "九月九日忆山东兄弟",
              "author": "王维",
              "dynasty": "唐",
              "couplets": [
                [
                  "独在异乡为异客",
                  "每逢佳节倍思亲"
                ],
                [
                  "遥知兄弟登高处",
                  "遍插茱萸少一人"
                ]
              ]
            },
            {
              "title": "绝句（迟日江山丽）",
              "author": "杜甫",
              "dynasty": "唐",
              "couplets": [
                [
                  "迟日江山丽",
                  "春风花草香"
                ],
                [
                  "泥融飞燕子",
                  "沙暖睡鸳鸯"
                ]
              ]
            },
            {
              "title": "惠崇春江晚景",
              "author": "苏轼",
              "dynasty": "宋",
              "couplets": [
                [
                  "竹外桃花三两枝",
                  "春江水暖鸭先知"
                ],
                [
                  "蒌蒿满地芦芽短",
                  "正是河豚欲上时"
                ]
              ]
            },
            {
              "title": "三衢道中",
              "author": "曾几",
              "dynasty": "宋",
              "couplets": [
                [
                  "梅子黄时日日晴",
                  "小溪泛尽却山行"
                ],
                [
                  "绿阴不减来时路",
                  "添得黄鹂四五声"
                ]
              ]
            }
          ]
        },
        "common": {
          "polyphones": [
            {
              "q": "「假日」中「假」的读音是？",
              "a": "jià",
              "tip": "假期读 jià，真假读 jiǎ。"
            },
            {
              "q": "「真假」中「假」的读音是？",
              "a": "jiǎ",
              "tip": "假期读 jià，真假读 jiǎ。"
            },
            {
              "q": "「相处」中「处」的读音是？",
              "a": "chǔ"
            },
            {
              "q": "「到处」中「处」的读音是？",
              "a": "chù"
            }
          ],
          "confuse": [
            {
              "q": "选字填空：蜜蜂（采 / 彩）花粉",
              "a": "采"
            },
            {
              "q": "选字填空：风（采 / 彩）真美",
              "a": "采"
            },
            {
              "q": "选字填空：欢（度 / 渡）春节",
              "a": "度"
            }
          ],
          "synonyms": [
            {
              "q": "「肯定」的近义词是？",
              "a": "一定"
            },
            {
              "q": "「突然」的近义词是？",
              "a": "忽然"
            },
            {
              "q": "「仔细」的近义词是？",
              "a": "认真"
            },
            {
              "q": "「诚实」的近义词是？",
              "a": "老实"
            },
            {
              "q": "「推测」的近义词是？",
              "a": "猜测"
            },
            {
              "q": "「诚恳」的近义词是？",
              "a": "诚挚"
            },
            {
              "q": "「惊慌」的近义词是？",
              "a": "慌张"
            },
            {
              "q": "「镇定」的近义词是？",
              "a": "镇静"
            },
            {
              "q": "「特殊」的近义词是？",
              "a": "特别"
            }
          ],
          "antonyms": [
            {
              "q": "「热闹」的反义词是？",
              "a": "冷清"
            },
            {
              "q": "「勇敢」的反义词是？",
              "a": "胆小"
            },
            {
              "q": "「失望」的反义词是？",
              "a": "希望"
            },
            {
              "q": "「谦虚」的反义词是？",
              "a": "骄傲"
            },
            {
              "q": "「复杂」的反义词是？",
              "a": "简单"
            },
            {
              "q": "「增加」的反义词是？",
              "a": "减少"
            },
            {
              "q": "「附近」的反义词是？",
              "a": "遥远"
            },
            {
              "q": "「讨厌」的反义词是？",
              "a": "喜欢"
            },
            {
              "q": "「否认」的反义词是？",
              "a": "承认"
            }
          ],
          "idioms": [
            {
              "q": "把成语补充完整：成群结（　）",
              "a": "队"
            },
            {
              "q": "把成语补充完整：争（　）恐后",
              "a": "先"
            },
            {
              "q": "把成语补充完整：五（　）丰登",
              "a": "谷"
            },
            {
              "q": "把成语补充完整：四（　）八方",
              "a": "面"
            },
            {
              "q": "把成语补充完整：一本正(　)",
              "a": "经"
            },
            {
              "q": "把成语补充完整：五(　)缤纷",
              "a": "彩"
            },
            {
              "q": "把成语补充完整：提心(　)胆",
              "a": "吊"
            },
            {
              "q": "把成语补充完整：目(　)口呆",
              "a": "瞪"
            },
            {
              "q": "把成语补充完整：大(　)失色",
              "a": "惊"
            }
          ],
          "reading": [
            {
              "title": "屋檐下的燕子",
              "passage": "春天，一对燕子在我家屋檐下筑了窝。它们衔来细枝和泥巴，一点一点把窝垒好。几天后，窝里传出小燕子的叫声。燕妈妈每天飞出去找虫子，再把食物送回窝里。小燕子长出羽毛后，常站在窝边练习拍翅膀。",
              "questions": [
                {
                  "q": "燕子用什么筑窝？",
                  "a": "细枝和泥巴",
                  "ds": [
                    "树叶和石头",
                    "稻草和水",
                    "羽毛和花瓣"
                  ]
                },
                {
                  "q": "燕妈妈每天飞出去做什么？",
                  "a": "找虫子",
                  "ds": [
                    "找树枝",
                    "找水喝",
                    "教小燕子唱歌"
                  ]
                },
                {
                  "q": "小燕子站在窝边练习什么？",
                  "a": "拍翅膀",
                  "ds": [
                    "捉虫子",
                    "筑新窝",
                    "游泳"
                  ]
                }
              ]
            }
          ],
          "meanings": [
            {
              "q": "「亡羊补牢」这个成语比喻什么？",
              "a": "出了问题以后及时想办法补救"
            },
            {
              "q": "「揠苗助长」这个成语比喻什么？",
              "a": "违反事物发展规律急于求成，反而坏事"
            },
            {
              "q": "「守株待兔」这个成语比喻什么？",
              "a": "不主动努力，妄想不劳而获"
            },
            {
              "q": "「南辕北辙」这个成语比喻什么？",
              "a": "行动和目的正好相反"
            }
          ]
        }
      },
      "4": {
        "up": {
          "poems": [
            {
              "title": "鹿柴",
              "author": "王维",
              "dynasty": "唐",
              "couplets": [
                [
                  "空山不见人",
                  "但闻人语响"
                ],
                [
                  "返景入深林",
                  "复照青苔上"
                ]
              ]
            },
            {
              "title": "暮江吟",
              "author": "白居易",
              "dynasty": "唐",
              "couplets": [
                [
                  "一道残阳铺水中",
                  "半江瑟瑟半江红"
                ],
                [
                  "可怜九月初三夜",
                  "露似真珠月似弓"
                ]
              ]
            },
            {
              "title": "题西林壁",
              "author": "苏轼",
              "dynasty": "宋",
              "couplets": [
                [
                  "横看成岭侧成峰",
                  "远近高低各不同"
                ],
                [
                  "不识庐山真面目",
                  "只缘身在此山中"
                ]
              ]
            },
            {
              "title": "雪梅",
              "author": "卢钺",
              "dynasty": "宋",
              "couplets": [
                [
                  "梅雪争春未肯降",
                  "骚人搁笔费评章"
                ],
                [
                  "梅须逊雪三分白",
                  "雪却输梅一段香"
                ]
              ]
            },
            {
              "title": "嫦娥",
              "author": "李商隐",
              "dynasty": "唐",
              "couplets": [
                [
                  "云母屏风烛影深",
                  "长河渐落晓星沉"
                ],
                [
                  "嫦娥应悔偷灵药",
                  "碧海青天夜夜心"
                ]
              ]
            },
            {
              "title": "出塞",
              "author": "王昌龄",
              "dynasty": "唐",
              "couplets": [
                [
                  "秦时明月汉时关",
                  "万里长征人未还"
                ],
                [
                  "但使龙城飞将在",
                  "不教胡马度阴山"
                ]
              ]
            },
            {
              "title": "凉州词",
              "author": "王翰",
              "dynasty": "唐",
              "couplets": [
                [
                  "葡萄美酒夜光杯",
                  "欲饮琵琶马上催"
                ],
                [
                  "醉卧沙场君莫笑",
                  "古来征战几人回"
                ]
              ]
            },
            {
              "title": "夏日绝句",
              "author": "李清照",
              "dynasty": "宋",
              "couplets": [
                [
                  "生当作人杰",
                  "死亦为鬼雄"
                ],
                [
                  "至今思项羽",
                  "不肯过江东"
                ]
              ]
            },
            {
              "title": "别董大",
              "author": "高适",
              "dynasty": "唐",
              "couplets": [
                [
                  "千里黄云白日曛",
                  "北风吹雁雪纷纷"
                ],
                [
                  "莫愁前路无知己",
                  "天下谁人不识君"
                ]
              ]
            }
          ],
          "literature": [
            {
              "q": "「但使龙城飞将在」中的「飞将」指的是谁？",
              "a": "李广"
            },
            {
              "q": "《题西林壁》的作者是？",
              "a": "苏轼"
            },
            {
              "q": "《鹿柴》的作者是？",
              "a": "王维"
            },
            {
              "q": "《出塞》的作者是？",
              "a": "王昌龄"
            },
            {
              "q": "《夏日绝句》的作者是？",
              "a": "李清照"
            },
            {
              "q": "《精卫填海》出自哪部古籍？",
              "a": "《山海经》"
            },
            {
              "q": "《王戎不取道旁李》选自哪部书？",
              "a": "《世说新语》"
            }
          ]
        },
        "down": {
          "poems": [
            {
              "title": "宿新市徐公店",
              "author": "杨万里",
              "dynasty": "宋",
              "couplets": [
                [
                  "篱落疏疏一径深",
                  "树头新绿未成阴"
                ],
                [
                  "儿童急走追黄蝶",
                  "飞入菜花无处寻"
                ]
              ]
            },
            {
              "title": "四时田园杂兴（其二十五）",
              "author": "范成大",
              "dynasty": "宋",
              "couplets": [
                [
                  "梅子金黄杏子肥",
                  "麦花雪白菜花稀"
                ],
                [
                  "日长篱落无人过",
                  "惟有蜻蜓蛱蝶飞"
                ]
              ]
            },
            {
              "title": "塞下曲",
              "author": "卢纶",
              "dynasty": "唐",
              "couplets": [
                [
                  "月黑雁飞高",
                  "单于夜遁逃"
                ],
                [
                  "欲将轻骑逐",
                  "大雪满弓刀"
                ]
              ]
            },
            {
              "title": "墨梅",
              "author": "王冕",
              "dynasty": "元",
              "couplets": [
                [
                  "我家洗砚池头树",
                  "朵朵花开淡墨痕"
                ],
                [
                  "不要人夸好颜色",
                  "只留清气满乾坤"
                ]
              ]
            },
            {
              "title": "芙蓉楼送辛渐",
              "author": "王昌龄",
              "dynasty": "唐",
              "couplets": [
                [
                  "寒雨连江夜入吴",
                  "平明送客楚山孤"
                ],
                [
                  "洛阳亲友如相问",
                  "一片冰心在玉壶"
                ]
              ]
            }
          ],
          "literature": [
            {
              "q": "《宿新市徐公店》的作者是？",
              "a": "杨万里"
            },
            {
              "q": "《清平乐·村居》的作者是？",
              "a": "辛弃疾"
            },
            {
              "q": "《墨梅》的作者是？",
              "a": "王冕"
            },
            {
              "q": "四下「快乐读书吧」《灰尘的旅行》的作者是？",
              "a": "高士其"
            },
            {
              "q": "四下「快乐读书吧」《十万个为什么》的作者是？",
              "a": "米·伊林"
            }
          ]
        },
        "common": {
          "polyphones": [
            {
              "q": "「系鞋带」中「系」的读音是？",
              "a": "jì",
              "tip": "系鞋带读 jì，关系读 xì。"
            },
            {
              "q": "「关系」中「系」的读音是？",
              "a": "xì",
              "tip": "系鞋带读 jì，关系读 xì。"
            },
            {
              "q": "「家雀儿」中「雀」的读音是？",
              "a": "qiǎo",
              "tip": "家雀儿口语读 qiǎo，麻雀读 què。"
            },
            {
              "q": "「麻雀」中「雀」的读音是？",
              "a": "què"
            },
            {
              "q": "「投降」中「降」的读音是？",
              "a": "xiáng"
            },
            {
              "q": "「下降」中「降」的读音是？",
              "a": "jiàng"
            },
            {
              "q": "「弯曲」中「曲」的读音是？",
              "a": "qū"
            },
            {
              "q": "「歌曲」中「曲」的读音是？",
              "a": "qǔ"
            },
            {
              "q": "「少年」中「少」的读音是？",
              "a": "shào"
            },
            {
              "q": "「多少」中「少」的读音是？",
              "a": "shǎo"
            },
            {
              "q": "「照相」中「相」的读音是？",
              "a": "xiàng"
            },
            {
              "q": "「相信」中「相」的读音是？",
              "a": "xiāng"
            },
            {
              "q": "「角色」中「角」的读音是？",
              "a": "jué"
            },
            {
              "q": "「角落」中「角」的读音是？",
              "a": "jiǎo"
            },
            {
              "q": "「哄骗」中「哄」的读音是？",
              "a": "hǒng"
            },
            {
              "q": "「哄笑」中「哄」的读音是？",
              "a": "hōng"
            },
            {
              "q": "「钉扣子」中「钉」的读音是？",
              "a": "dìng"
            },
            {
              "q": "「钉子」中「钉」的读音是？",
              "a": "dīng"
            },
            {
              "q": "「屏息」中「屏」的读音是？",
              "a": "bǐng"
            },
            {
              "q": "「屏幕」中「屏」的读音是？",
              "a": "píng"
            },
            {
              "q": "「闷热」中「闷」的读音是？",
              "a": "mēn"
            },
            {
              "q": "「烦闷」中「闷」的读音是？",
              "a": "mèn"
            },
            {
              "q": "「薄饼」中「薄」的读音是？",
              "a": "báo"
            },
            {
              "q": "「单薄」中「薄」的读音是？",
              "a": "bó"
            },
            {
              "q": "「扇风」中「扇」的读音是？",
              "a": "shān"
            },
            {
              "q": "「扇子」中「扇」的读音是？",
              "a": "shàn"
            },
            {
              "q": "「旋风」中「旋」的读音是？",
              "a": "xuàn"
            },
            {
              "q": "「旋转」中「旋」的读音是？",
              "a": "xuán"
            },
            {
              "q": "「重复」中「重」的读音是？",
              "a": "chóng"
            },
            {
              "q": "「重要」中「重」的读音是？",
              "a": "zhòng"
            }
          ],
          "confuse": [
            {
              "q": "（暮 / 幕）色",
              "a": "暮",
              "tip": "暮色指傍晚天色；幕布用「幕」。"
            },
            {
              "q": "（幕 / 暮）布",
              "a": "幕"
            },
            {
              "q": "（须 / 需）要",
              "a": "需",
              "tip": "「需要」用「需」，「胡须」用「须」。"
            },
            {
              "q": "胡（须 / 需）",
              "a": "须"
            },
            {
              "q": "（克 / 刻）苦",
              "a": "刻"
            },
            {
              "q": "（克 / 刻）服",
              "a": "克"
            },
            {
              "q": "分（辨 / 辩）",
              "a": "辨",
              "tip": "辨别的「辨」中间是点撇；辩论的「辩」中间是言字旁。"
            },
            {
              "q": "争（辨 / 辩）",
              "a": "辩"
            },
            {
              "q": "（劫 / 竭）难",
              "a": "劫"
            },
            {
              "q": "枯（劫 / 竭）",
              "a": "竭"
            },
            {
              "q": "（历 / 厉）史",
              "a": "历"
            },
            {
              "q": "严（历 / 厉）",
              "a": "厉"
            },
            {
              "q": "（罐 / 灌）头",
              "a": "罐"
            },
            {
              "q": "浇（罐 / 灌）",
              "a": "灌"
            },
            {
              "q": "（幻 / 幼）想",
              "a": "幻"
            },
            {
              "q": "（幻 / 幼）儿",
              "a": "幼"
            },
            {
              "q": "口（梢 / 哨）",
              "a": "哨"
            },
            {
              "q": "（篇 / 遍）章",
              "a": "篇"
            },
            {
              "q": "（锐 / 悦）利",
              "a": "锐"
            },
            {
              "q": "慰（藉 / 籍）",
              "a": "藉",
              "tip": "慰藉读 wèi jiè。"
            },
            {
              "q": "（慌 / 荒）张",
              "a": "慌"
            },
            {
              "q": "（霸 / 罢）气",
              "a": "霸"
            }
          ],
          "synonyms": [
            {
              "q": "「照看」的近义词是？",
              "a": "照料"
            },
            {
              "q": "「嘱咐」的近义词是？",
              "a": "叮嘱"
            },
            {
              "q": "「抱怨」的近义词是？",
              "a": "埋怨"
            },
            {
              "q": "「沮丧」的近义词是？",
              "a": "消沉"
            },
            {
              "q": "「熟练」的近义词是？",
              "a": "熟悉"
            },
            {
              "q": "「妨碍」的近义词是？",
              "a": "阻碍"
            },
            {
              "q": "「古怪」的近义词是？",
              "a": "奇怪"
            },
            {
              "q": "「尽职」的近义词是？",
              "a": "尽责"
            },
            {
              "q": "「勇敢」的近义词是？",
              "a": "勇猛"
            },
            {
              "q": "「淘气」的近义词是？",
              "a": "顽皮"
            },
            {
              "q": "「凝视」的近义词是？",
              "a": "注视"
            },
            {
              "q": "「温柔」的近义词是？",
              "a": "温顺"
            },
            {
              "q": "「商量」的近义词是？",
              "a": "商榷"
            },
            {
              "q": "「赶紧」的近义词是？",
              "a": "赶快"
            }
          ],
          "antonyms": [
            {
              "q": "「镇静」的反义词是？",
              "a": "慌张"
            },
            {
              "q": "「抱怨」的反义词是？",
              "a": "感激"
            },
            {
              "q": "「安慰」的反义词是？",
              "a": "责备"
            },
            {
              "q": "「神秘」的反义词是？",
              "a": "平常"
            },
            {
              "q": "「沮丧」的反义词是？",
              "a": "高兴"
            },
            {
              "q": "「倔强」的反义词是？",
              "a": "温顺"
            },
            {
              "q": "「尽职」的反义词是？",
              "a": "失职"
            },
            {
              "q": "「勇猛」的反义词是？",
              "a": "胆小"
            },
            {
              "q": "「暖和」的反义词是？",
              "a": "寒冷"
            },
            {
              "q": "「变化多端」的反义词是？",
              "a": "一成不变"
            },
            {
              "q": "「老实」的反义词是？",
              "a": "调皮"
            },
            {
              "q": "「丰富」的反义词是？",
              "a": "单调"
            },
            {
              "q": "「生气勃勃」的反义词是？",
              "a": "死气沉沉"
            },
            {
              "q": "「柔软」的反义词是？",
              "a": "坚硬"
            },
            {
              "q": "「扩大」的反义词是？",
              "a": "缩小"
            },
            {
              "q": "「集合」的反义词是？",
              "a": "解散"
            },
            {
              "q": "「撒谎」的反义词是？",
              "a": "坦诚"
            },
            {
              "q": "「温和」的反义词是？",
              "a": "粗暴"
            },
            {
              "q": "「爱护」的反义词是？",
              "a": "破坏"
            },
            {
              "q": "「慌忙」的反义词是？",
              "a": "从容"
            }
          ],
          "idioms": [
            {
              "q": "把成语补充完整：从容不(　)",
              "a": "迫"
            },
            {
              "q": "把成语补充完整：如(　)添翼",
              "a": "虎"
            },
            {
              "q": "把成语补充完整：呆若(　)鸡",
              "a": "木"
            },
            {
              "q": "把成语补充完整：(　)马功劳",
              "a": "汗"
            },
            {
              "q": "把成语补充完整：不容争(　)",
              "a": "辩"
            },
            {
              "q": "把成语补充完整：目不转(　)",
              "a": "睛"
            },
            {
              "q": "把成语补充完整：依依不(　)",
              "a": "舍"
            },
            {
              "q": "把成语补充完整：心(　)气和",
              "a": "平"
            },
            {
              "q": "把成语补充完整：(　)疲力尽",
              "a": "筋"
            },
            {
              "q": "把成语补充完整：(　)钉截铁",
              "a": "斩"
            },
            {
              "q": "把成语补充完整：饱受(　)寒",
              "a": "风"
            },
            {
              "q": "把成语补充完整：胸有成(　)",
              "a": "竹"
            },
            {
              "q": "把成语补充完整：鹏(　)万里",
              "a": "程"
            },
            {
              "q": "把成语补充完整：手不(　)卷",
              "a": "释"
            },
            {
              "q": "把成语补充完整：雄心(　)志",
              "a": "壮"
            },
            {
              "q": "把成语补充完整：知(　)知彼",
              "a": "己"
            },
            {
              "q": "把成语补充完整：随(　)而安",
              "a": "遇"
            },
            {
              "q": "把成语补充完整：金(　)辉煌",
              "a": "碧"
            },
            {
              "q": "把成语补充完整：天高地(　)",
              "a": "阔"
            },
            {
              "q": "把成语补充完整：惊天(　)地",
              "a": "动"
            }
          ],
          "rhetoric": [
            {
              "q": "「我和阿妈走月亮」在文中多次出现，运用了什么修辞？",
              "a": "反复"
            },
            {
              "q": "「浪潮越来越近，犹如千万匹白色战马齐头并进」运用了什么修辞？",
              "a": "比喻"
            },
            {
              "q": "「许多鲜嫩的笋，成群地从土里探出头来」运用了什么修辞？",
              "a": "拟人"
            },
            {
              "q": "「漓江的水真静啊……真清啊……真绿啊……」运用了什么修辞？",
              "a": "排比"
            },
            {
              "q": "「飞流直下三千尺，疑是银河落九天」运用了什么修辞？",
              "a": "夸张"
            },
            {
              "q": "「我们怎能向对方屈服呢？」运用了什么修辞？",
              "a": "反问"
            },
            {
              "q": "「是谁来呼风唤雨呢？当然是人类。」运用了什么修辞？",
              "a": "设问"
            },
            {
              "q": "「那声音如同山崩地裂，好像大地都被震得颤动起来」运用了什么修辞？",
              "a": "夸张"
            },
            {
              "q": "「蟋蟀在平台上弹琴」运用了什么修辞？",
              "a": "拟人"
            },
            {
              "q": "「这不就是很伟大的奇观吗？」运用了什么修辞？",
              "a": "反问"
            },
            {
              "q": "「爬山虎的脚像蜗牛的触角」运用了什么修辞？",
              "a": "比喻"
            },
            {
              "q": "「月光照亮了点苍山，照亮了大青树，照亮了村间的大道和小路」运用了什么修辞？",
              "a": "排比"
            }
          ],
          "conjunctions": [
            {
              "q": "（　）天气很冷，（　）他坚持早起跑步。",
              "a": "虽然……但是……"
            },
            {
              "q": "（　）你认真学习，（　）会取得进步。",
              "a": "只要……就……"
            },
            {
              "q": "（　）明天下雨，我们（　）改期去春游。",
              "a": "如果……就……"
            },
            {
              "q": "他（　）成绩好，（　）乐于助人。",
              "a": "不但……而且……"
            },
            {
              "q": "（　）遇到多大的困难，我们（　）不放弃。",
              "a": "无论……都……"
            },
            {
              "q": "（　）他昨夜没睡好，（　）上课打不起精神。",
              "a": "因为……所以……"
            },
            {
              "q": "这件衣服（　）便宜，（　）好看。",
              "a": "既……又……"
            },
            {
              "q": "这次失败（　）因为运气差，（　）因为准备不充分。",
              "a": "不是……而是……"
            }
          ],
          "sentenceFix": [
            {
              "q": "病句「这篇作文中不正确的错别字太多了」，修改正确的是？",
              "a": "这篇作文中的错别字太多了。",
              "ds": [
                "这篇作文中不正确的字太多了。",
                "这篇作文里正确的错别字太多了。",
                "这篇作文中太多的错别字不正确了。"
              ]
            },
            {
              "q": "病句「这个实验引起了同学们的爱好」，修改正确的是？",
              "a": "这个实验引起了同学们的兴趣。",
              "ds": [
                "这个实验引起了同学们的爱护。",
                "这个实验使同学们爱好起来了。",
                "这个实验引起同学们的爱好心。"
              ]
            },
            {
              "q": "病句「我们必须认真改正并仔细检查作业中的错误」，修改正确的是？",
              "a": "我们必须仔细检查并认真改正作业中的错误。",
              "ds": [
                "我们必须认真改正作业中的错误并检查。",
                "我们必须仔细检查并改正作业中的认真错误。",
                "我们必须认真检查并仔细改正作业中的错误不少。"
              ]
            },
            {
              "q": "病句「经过努力，我的学习态度提高了」，修改正确的是？",
              "a": "经过努力，我的学习成绩提高了。",
              "ds": [
                "经过努力，我的学习态度增加了。",
                "经过努力，我的学习态度进步了。",
                "通过努力，使我的学习态度提高了。"
              ]
            },
            {
              "q": "病句「我们要养成认真完成作业」，修改正确的是？",
              "a": "我们要养成认真完成作业的习惯。",
              "ds": [
                "我们要认真养成完成作业。",
                "我们要养成认真作业完成。",
                "我们要把认真完成作业养成。"
              ]
            },
            {
              "q": "病句「他大概一定是忘记带书了」，修改正确的是？",
              "a": "他大概忘记带书了。",
              "ds": [
                "他一定大概忘记带书了。",
                "他一定没有忘记带书了。",
                "他大概一定不会忘记带书了。"
              ]
            },
            {
              "q": "病句「秋天的北京是一个美丽的季节」，修改正确的是？",
              "a": "北京的秋天是一个美丽的季节。",
              "ds": [
                "秋天是一个美丽的北京。",
                "秋天的北京是一个美丽的地方。",
                "北京是秋天一个美丽的季节。"
              ]
            },
            {
              "q": "病句「教室里静悄悄的，没有一个人，只有小明还在看书」，修改正确的是？",
              "a": "教室里静悄悄的，只有小明还在看书。",
              "ds": [
                "教室里没有一个人，只有小明还在看书。",
                "教室里静悄悄的，没有一个人看书。",
                "教室里静悄悄的，人都走了，只有小明没走。"
              ]
            }
          ],
          "meanings": [
            {
              "q": "「表里如一」中「表」的意思是？",
              "a": "露在外面的",
              "ds": [
                "说出来",
                "表格",
                "榜样"
              ]
            },
            {
              "q": "「微不足道」中「足」的意思是？",
              "a": "值得",
              "ds": [
                "脚",
                "足够",
                "满足"
              ]
            },
            {
              "q": "「回首遥望」中「首」的意思是？",
              "a": "头，脑袋",
              "ds": [
                "第一位的",
                "方向的一头",
                "量词"
              ]
            },
            {
              "q": "「尽心尽力」中「尽」的意思是？",
              "a": "用尽，竭力",
              "ds": [
                "完了",
                "都，全",
                "达到极点"
              ]
            },
            {
              "q": "「只缘身在此山中」中「缘」的意思是？",
              "a": "因为",
              "ds": [
                "缘分",
                "边缘",
                "沿着"
              ]
            },
            {
              "q": "「题西林壁」中「题」的意思是？",
              "a": "书写，题写",
              "ds": [
                "题目",
                "问题",
                "议论"
              ]
            },
            {
              "q": "「可怜九月初三夜」中「可怜」的意思是？",
              "a": "可爱",
              "ds": [
                "值得同情",
                "贫穷",
                "可惜"
              ]
            },
            {
              "q": "「最喜小儿亡赖」中「亡赖」的意思是？",
              "a": "顽皮、淘气",
              "ds": [
                "无理取闹",
                "没有依靠",
                "懒惰"
              ]
            },
            {
              "q": "「爱不释手」中「释」的意思是？",
              "a": "放下",
              "ds": [
                "解释",
                "释放",
                "消散"
              ]
            },
            {
              "q": "「若隐若现」中「若」的意思是？",
              "a": "好像",
              "ds": [
                "如果",
                "你",
                "这样"
              ]
            },
            {
              "q": "「屏息凝视」中「屏」的意思是？",
              "a": "抑止呼吸",
              "ds": [
                "屏幕",
                "遮挡",
                "屏风"
              ]
            },
            {
              "q": "「万象更新」中「更」的意思是？",
              "a": "变更，更换",
              "ds": [
                "更加",
                "经历",
                "另外"
              ]
            }
          ],
          "collocations": [
            {
              "q": "「性格」应搭配哪一项？",
              "a": "开朗"
            },
            {
              "q": "「爱护」应搭配哪一项？",
              "a": "公物"
            },
            {
              "q": "「工作」应搭配哪一项？",
              "a": "细致"
            },
            {
              "q": "「改善」应搭配哪一项？",
              "a": "生活"
            },
            {
              "q": "「发挥」应搭配哪一项？",
              "a": "作用"
            },
            {
              "q": "「端正」应搭配哪一项？",
              "a": "态度"
            },
            {
              "q": "「严格」应搭配哪一项？",
              "a": "要求"
            },
            {
              "q": "「发现」应搭配哪一项？",
              "a": "问题"
            },
            {
              "q": "「增强」应搭配哪一项？",
              "a": "体质"
            },
            {
              "q": "「周密」应搭配哪一项？",
              "a": "计划"
            },
            {
              "q": "「猛烈」应搭配哪一项？",
              "a": "狂风"
            },
            {
              "q": "「温柔」应搭配哪一项？",
              "a": "话语"
            }
          ],
          "accumulation": [
            {
              "q": "好问则裕，________。（《尚书》）",
              "a": "自用则小"
            },
            {
              "q": "博学之，审问之，慎思之，明辨之，________。（《礼记》）",
              "a": "笃行之"
            },
            {
              "q": "智能之士，不学不成，________。（王充）",
              "a": "不问不知"
            },
            {
              "q": "人非生而知之者，________？（韩愈）",
              "a": "孰能无惑"
            },
            {
              "q": "立了秋，________。",
              "a": "把扇丢"
            },
            {
              "q": "二八月，________。",
              "a": "乱穿衣"
            },
            {
              "q": "夏雨少，________。",
              "a": "秋霜早"
            },
            {
              "q": "一场秋雨一场寒，________。",
              "a": "十场秋雨要穿棉"
            },
            {
              "q": "八月暖，九月温，________。",
              "a": "十月还有小阳春"
            },
            {
              "q": "尺有所短，________。",
              "a": "寸有所长"
            },
            {
              "q": "机不可失，________。",
              "a": "时不再来"
            },
            {
              "q": "差之毫厘，________。",
              "a": "谬以千里"
            },
            {
              "q": "病从口入，________。",
              "a": "祸从口出"
            },
            {
              "q": "一言既出，________。",
              "a": "驷马难追"
            },
            {
              "q": "比上不足，________。",
              "a": "比下有余"
            }
          ],
          "pinyinWords": [
            {
              "q": "看拼音写词语：qīng chè",
              "a": "清澈",
              "ds": [
                "清彻",
                "轻澈",
                "青澈"
              ]
            },
            {
              "q": "看拼音写词语：lǒng zhào",
              "a": "笼罩",
              "ds": [
                "笼照",
                "拢罩",
                "龙罩"
              ]
            },
            {
              "q": "看拼音写词语：fèi téng",
              "a": "沸腾",
              "ds": [
                "沸滕",
                "费腾",
                "拂腾"
              ]
            },
            {
              "q": "看拼音写词语：zī wèi",
              "a": "滋味",
              "ds": [
                "资味",
                "姿味",
                "知味"
              ]
            },
            {
              "q": "看拼音写词语：shì hòu",
              "a": "侍候",
              "ds": [
                "伺候",
                "事后",
                "侍后"
              ]
            },
            {
              "q": "看拼音写词语：pán xuán",
              "a": "盘旋",
              "ds": [
                "盘玄",
                "磐旋",
                "盘漩"
              ]
            },
            {
              "q": "看拼音写词语：wā jué",
              "a": "挖掘",
              "ds": [
                "挖决",
                "娃掘",
                "挖崛"
              ]
            },
            {
              "q": "看拼音写词语：yǐn bì",
              "a": "隐蔽",
              "ds": [
                "隐敝",
                "引蔽",
                "隐壁"
              ]
            },
            {
              "q": "看拼音写词语：chóng gāo",
              "a": "崇高",
              "ds": [
                "崇告",
                "虫高",
                "充高"
              ]
            },
            {
              "q": "看拼音写词语：diāo kè",
              "a": "雕刻",
              "ds": [
                "雕客",
                "凋刻",
                "雕克"
              ]
            },
            {
              "q": "看拼音写词语：dūn xià",
              "a": "蹲下",
              "ds": [
                "敦下",
                "顿下",
                "蹲夏"
              ]
            },
            {
              "q": "看拼音写词语：níng shì",
              "a": "凝视",
              "ds": [
                "疑视",
                "宁视",
                "凝是"
              ]
            },
            {
              "q": "看拼音写词语：kāi pì",
              "a": "开辟",
              "ds": [
                "开僻",
                "开壁",
                "凯辟"
              ]
            },
            {
              "q": "看拼音写词语：cōng yù",
              "a": "葱郁",
              "ds": [
                "葱育",
                "聪郁",
                "葱裕"
              ]
            },
            {
              "q": "看拼音写词语：xí jī",
              "a": "袭击",
              "ds": [
                "习击",
                "袭机",
                "席击"
              ]
            },
            {
              "q": "看拼音写词语：guī fàn",
              "a": "规范",
              "ds": [
                "归范",
                "规犯",
                "龟范"
              ]
            },
            {
              "q": "看拼音写词语：mǐn jié",
              "a": "敏捷",
              "ds": [
                "敏结",
                "民捷",
                "敏截"
              ]
            },
            {
              "q": "看拼音写词语：chàn dòng",
              "a": "颤动",
              "ds": [
                "战动",
                "颤东",
                "擅动"
              ]
            },
            {
              "q": "看拼音写词语：zhǎn xīn",
              "a": "崭新",
              "ds": [
                "斩新",
                "展新",
                "崭心"
              ]
            },
            {
              "q": "看拼音写词语：qī wǔ",
              "a": "欺侮",
              "ds": [
                "欺悔",
                "期侮",
                "欺武"
              ]
            },
            {
              "q": "看拼音写词语：jué qǐ",
              "a": "崛起",
              "ds": [
                "掘起",
                "崛启",
                "决起"
              ]
            },
            {
              "q": "看拼音写词语：qiè yì",
              "a": "惬意",
              "ds": [
                "怯意",
                "切意",
                "惬义"
              ]
            },
            {
              "q": "看拼音写词语：chǔ cún",
              "a": "储存",
              "ds": [
                "储村",
                "处存",
                "储尊"
              ]
            },
            {
              "q": "看拼音写词语：yōu lǜ",
              "a": "忧虑",
              "ds": [
                "优虑",
                "忧率",
                "幽虑"
              ]
            },
            {
              "q": "看拼音写词语：tān tú",
              "a": "贪图",
              "ds": [
                "滩图",
                "贪涂",
                "谈图"
              ]
            },
            {
              "q": "看拼音写词语：bǐng xī",
              "a": "屏息",
              "ds": [
                "并息",
                "屏吸",
                "饼息"
              ]
            },
            {
              "q": "看拼音写词语：péng bó",
              "a": "蓬勃",
              "ds": [
                "蓬搏",
                "朋勃",
                "篷勃"
              ]
            },
            {
              "q": "看拼音写词语：qiāng diào",
              "a": "腔调",
              "ds": [
                "腔掉",
                "抢调",
                "枪调"
              ]
            },
            {
              "q": "看拼音写词语：jiě mèn",
              "a": "解闷",
              "ds": [
                "解们",
                "姐闷",
                "介闷"
              ]
            },
            {
              "q": "看拼音写词语：zāo yù",
              "a": "遭遇",
              "ds": [
                "糟遇",
                "遭欲",
                "造遇"
              ]
            },
            {
              "q": "看拼音写词语：liáo liàng",
              "a": "嘹亮",
              "ds": [
                "缭亮",
                "了亮",
                "嘹量"
              ]
            },
            {
              "q": "看拼音写词语：wū yán",
              "a": "屋檐",
              "ds": [
                "屋沿",
                "乌檐",
                "屋颜"
              ]
            },
            {
              "q": "看拼音写词语：zhuāng shì",
              "a": "装饰",
              "ds": [
                "妆饰",
                "装是",
                "壮饰"
              ]
            },
            {
              "q": "看拼音写词语：hé xié",
              "a": "和谐",
              "ds": [
                "合谐",
                "和协",
                "河谐"
              ]
            },
            {
              "q": "看拼音写词语：wèi jiè",
              "a": "慰藉",
              "ds": [
                "慰籍",
                "慰借",
                "卫藉"
              ]
            },
            {
              "q": "看拼音写词语：shǎn shuò",
              "a": "闪烁",
              "ds": [
                "闪铄",
                "闪硕",
                "陕烁"
              ]
            }
          ],
          "sentenceRewrite": [
            {
              "q": "把反问句改成陈述句：「我们怎能向对方屈服呢？」",
              "a": "我们不能向对方屈服。",
              "ds": [
                "我们能向对方屈服。",
                "我们必须向对方屈服。",
                "我们怎能不向对方屈服呢？"
              ]
            },
            {
              "q": "把反问句改成陈述句：「面对这个失去亲人的孩子，我们怎能袖手旁观呢？」",
              "a": "面对这个失去亲人的孩子，我们不能袖手旁观。",
              "ds": [
                "面对这个失去亲人的孩子，我们可以袖手旁观。",
                "面对这个失去亲人的孩子，我们要袖手旁观。",
                "面对这个失去亲人的孩子，我们怎能不袖手旁观呢？"
              ]
            },
            {
              "q": "把反问句改成陈述句：「这不是很伟大的奇观吗？」",
              "a": "这是很伟大的奇观。",
              "ds": [
                "这不是很伟大的奇观。",
                "这难道是很伟大的奇观吗？",
                "这也许不是伟大的奇观。"
              ]
            },
            {
              "q": "把陈述句改成反问句：「男子汉说话要算数。」",
              "a": "男子汉说话怎能不算数呢？",
              "ds": [
                "男子汉说话算数吗？",
                "男子汉说话不要算数吗？",
                "男子汉说话算数吧？"
              ]
            },
            {
              "q": "把陈述句改成反问句：「小珊迪的遭遇很让人同情。」",
              "a": "小珊迪的遭遇怎能不让人同情呢？",
              "ds": [
                "小珊迪的遭遇让人同情吗？",
                "小珊迪的遭遇不让人同情吗？",
                "小珊迪的遭遇很让人同情吧？"
              ]
            },
            {
              "q": "把句子改成「被」字句：「大风把路边的小树吹倒了。」",
              "a": "路边的小树被大风吹倒了。",
              "ds": [
                "大风被路边的小树吹倒了。",
                "路边的小树把大风吹倒了。",
                "路边的小树被吹倒了大风。"
              ]
            },
            {
              "q": "把句子改成「把」字句：「我的作业被妹妹弄脏了。」",
              "a": "妹妹把我的作业弄脏了。",
              "ds": [
                "我把妹妹的作业弄脏了。",
                "我的作业把妹妹弄脏了。",
                "妹妹被我的作业弄脏了。"
              ]
            },
            {
              "q": "缩句：「勤劳的蜜蜂在花丛中忙碌地采蜜。」",
              "a": "蜜蜂采蜜。",
              "ds": [
                "蜜蜂在花丛中采蜜。",
                "勤劳的蜜蜂采蜜。",
                "蜜蜂忙碌地采蜜。"
              ]
            },
            {
              "q": "缩句：「钱塘江大潮自古以来被称为天下奇观。」",
              "a": "大潮被称为奇观。",
              "ds": [
                "钱塘江大潮被称为奇观。",
                "大潮自古以来被称为奇观。",
                "大潮被称为天下奇观。"
              ]
            },
            {
              "q": "缩句：「温暖的阳光照耀着辽阔的草原。」",
              "a": "阳光照耀着草原。",
              "ds": [
                "阳光照耀着辽阔的草原。",
                "温暖的阳光照耀着草原。",
                "阳光照耀草原。"
              ]
            },
            {
              "q": "把句子改成比喻句：「漓江的水很绿。」",
              "a": "漓江的水绿得像一块无瑕的翡翠。",
              "ds": [
                "漓江的水很绿很绿。",
                "漓江的水绿得让人喜欢。",
                "漓江的水轻轻地荡漾着。"
              ]
            },
            {
              "q": "把句子改成拟人句：「春天来了，花儿开了。」",
              "a": "春天来了，花儿绽开了笑脸。",
              "ds": [
                "春天来了，公园里长出了花。",
                "春天来了，花儿像红霞一样。",
                "春天来了，天气变暖了。"
              ]
            },
            {
              "q": "把直述句改成转述句：「小明说：『我今天不去公园了。』」",
              "a": "小明说，他今天不去公园了。",
              "ds": [
                "小明说，我今天不去公园了。",
                "小明说，他明天不去公园了。",
                "小明说：他今天不去公园了。"
              ]
            },
            {
              "q": "把直述句改成转述句：「妈妈对我说：『你快去写作业。』」",
              "a": "妈妈对我说，让我快去写作业。",
              "ds": [
                "妈妈对我说，你快去写作业。",
                "妈妈对他说，让我快去写作业。",
                "妈妈对我说：让我快去写作业。"
              ]
            },
            {
              "q": "用关联词合并：「天气很冷。他坚持早起跑步。」（虽然……但是……）",
              "a": "虽然天气很冷，但是他坚持早起跑步。",
              "ds": [
                "因为天气很冷，所以他坚持早起跑步。",
                "虽然天气很冷，所以他坚持早起跑步。",
                "天气很冷，而且他坚持早起跑步。"
              ]
            },
            {
              "q": "扩句，把「小鸟飞过」写具体，最恰当的一项是？",
              "a": "一只可爱的小鸟轻快地飞过蓝天。",
              "ds": [
                "小鸟飞过。",
                "小鸟飞过天空很快。",
                "有小鸟，飞过蓝天。"
              ]
            }
          ],
          "reading": [
            {
              "title": "窗前的爬山虎",
              "passage": "我家窗前有一墙爬山虎。春天，它刚长出嫩红的叶子，小小的，像一个个害羞的孩子。夏天，叶子长大了，绿得发亮，一顺儿朝下，铺满了整面墙，没有一点空隙。风一吹，叶子轻轻漾起波纹，好看极了。爬山虎的脚长在茎上，每根细丝像蜗牛的触角，巴在墙上十分牢固。妈妈说，爬山虎不争不抢，却把一面墙变成了绿色的屏风。我渐渐喜欢上了它。",
              "questions": [
                {
                  "q": "短文主要写了什么？",
                  "a": "爬山虎的叶子和脚，以及「我」对它的喜爱",
                  "ds": [
                    "爬山虎怎样开花结果",
                    "妈妈怎样种花",
                    "窗前的天气如何变化"
                  ]
                },
                {
                  "q": "「一顺儿朝下」说明叶子怎么样？",
                  "a": "朝向一致，排列整齐",
                  "ds": [
                    "长得歪歪扭扭",
                    "大小各不相同",
                    "颜色有深有浅"
                  ]
                },
                {
                  "q": "「每根细丝像蜗牛的触角」用了什么修辞？",
                  "a": "比喻",
                  "ds": [
                    "拟人",
                    "排比",
                    "夸张"
                  ]
                }
              ]
            },
            {
              "title": "一只小蜗牛",
              "passage": "雨后，我在墙角发现一只小蜗牛。它背着一个螺旋形的壳，慢悠悠地向前爬。我特意挡在它前面，它并没有回头，只是把触角缩了缩，又从旁边绕了过去。我想，它大概是想去墙根那片嫩叶吧。后来我查了书，才知道蜗牛爬过的地方会留下一条亮亮的痕迹，那是它分泌的黏液，能帮助它牢牢贴住墙面。一只小小的蜗牛，原来也有这么多学问。",
              "questions": [
                {
                  "q": "「我」挡在蜗牛前面时，蜗牛是怎么做的？",
                  "a": "把触角缩了缩，从旁边绕过去",
                  "ds": [
                    "立刻掉头爬走",
                    "停在原地不动",
                    "缩进壳里再也不出来"
                  ]
                },
                {
                  "q": "蜗牛爬过留下的亮痕是什么？",
                  "a": "帮助它贴住墙面的黏液",
                  "ds": [
                    "雨水",
                    "蜗牛的脚印",
                    "叶子上的露水"
                  ]
                },
                {
                  "q": "这篇短文告诉我们的道理是？",
                  "a": "留心观察，小小的生命里也有学问",
                  "ds": [
                    "蜗牛跑得比蚂蚁快",
                    "下雨天不要出门",
                    "遇到障碍就要退回"
                  ]
                }
              ]
            },
            {
              "title": "奶奶的菜园",
              "passage": "奶奶在屋后开了一小块菜园。春天，她把黄瓜、番茄和青菜的种子撒进松软的土里，浇上水，再盖一层薄薄的稻草。没过多久，嫩芽便顶破泥土探出头来。夏天，黄瓜架上挂满了带刺的小黄瓜，番茄由青变红，像一盏盏小灯笼。奶奶常摘下最新鲜的菜给我做汤，汤里带着淡淡的甜味。我觉得，那味道里藏着奶奶的辛苦，也藏着爱。",
              "questions": [
                {
                  "q": "奶奶在春天做了什么？",
                  "a": "撒种、浇水、盖稻草",
                  "ds": [
                    "摘黄瓜做汤",
                    "搭黄瓜架",
                    "把菜园扩大"
                  ]
                },
                {
                  "q": "「番茄由青变红，像一盏盏小灯笼」把番茄比作什么？",
                  "a": "小灯笼",
                  "ds": [
                    "小黄瓜",
                    "嫩芽",
                    "稻草"
                  ]
                },
                {
                  "q": "「汤里带着淡淡的甜味」里的「甜味」更是指什么？",
                  "a": "奶奶的关爱带来的温暖",
                  "ds": [
                    "放了太多白糖",
                    "番茄没有成熟",
                    "泉水本身很甜"
                  ]
                }
              ]
            },
            {
              "title": "坚持写日记的孩子",
              "passage": "小刚刚上一年级时，最怕写作文，一拿起笔就皱眉头。老师告诉他：「每天写一句话，也算日记。」于是他坚持下来：今天写「我给花盆浇了水」，明天写「放学时看见一只花猫」。一学期过去，他攒了满满一本。到了四年级，老师布置写景作文，小刚很快写出了一段生动的话，还被念给全班听。他这才明白，原来本领是一天一天练出来的。",
              "questions": [
                {
                  "q": "老师给小刚的建议是？",
                  "a": "每天写一句话，坚持记日记",
                  "ds": [
                    "每天背一首古诗",
                    "只写最长的作文",
                    "等长大了再写"
                  ]
                },
                {
                  "q": "小刚的日记能写生动，靠的是？",
                  "a": "长期坚持观察和记录",
                  "ds": [
                    "一次偶然的灵感",
                    "抄别人的作文",
                    "老师替他写"
                  ]
                },
                {
                  "q": "短文想告诉我们什么？",
                  "a": "坚持练习，日积月累就会有进步",
                  "ds": [
                    "写日记比什么都难",
                    "作文写得越长越好",
                    "不用从小练习"
                  ]
                }
              ]
            },
            {
              "title": "热闹的池塘",
              "passage": "夏天的池塘可热闹了。荷叶挨挨挤挤的，像一把把撑开的小绿伞。粉红的荷花从荷叶之间冒出来，有的才展开两三片花瓣，有的全开了，露出嫩黄的小莲蓬。蜻蜓停在荷尖上，青蛙蹲在荷叶上「呱呱」地唱歌。小鱼在荷叶下捉迷藏，一眨眼就钻进了水草里。傍晚，水面被夕阳染成金色，连空气里都飘着淡淡的清香。",
              "questions": [
                {
                  "q": "短文是围绕哪一句话来写的？",
                  "a": "夏天的池塘可热闹了。",
                  "ds": [
                    "荷叶像小绿伞",
                    "傍晚水面变成金色",
                    "空气里飘着清香"
                  ]
                },
                {
                  "q": "文中没有写到的小动物是？",
                  "a": "蝴蝶",
                  "ds": [
                    "蜻蜓",
                    "青蛙",
                    "小鱼"
                  ]
                },
                {
                  "q": "「荷花从荷叶之间冒出来」的「冒」字写出了荷花？",
                  "a": "生机勃勃、迫不及待地开放",
                  "ds": [
                    "被风吹倒了",
                    "长得很慢",
                    "躲在荷叶下面"
                  ]
                }
              ]
            },
            {
              "title": "诚实的孩子",
              "passage": "星期天，小宇在院子里踢球，一不小心把邻居王伯伯家的花盆踢碎了。他慌张地跑回家，可心里总是不踏实。吃过午饭，他鼓起勇气去向王伯伯承认了错误，还把自己攒的零花钱递了过去。王伯伯摸摸他的头，笑着说：「花盆碎了不要紧，敢承认错误，比什么都珍贵。」小宇心里一下子轻松了，阳光照在脸上，格外明亮。",
              "questions": [
                {
                  "q": "小宇踢碎花盆后，最先的做法是？",
                  "a": "慌张地跑回家",
                  "ds": [
                    "立刻去承认错误",
                    "假装什么也没发生",
                    "叫上伙伴一起玩"
                  ]
                },
                {
                  "q": "王伯伯为什么夸小宇？",
                  "a": "他敢于承认错误",
                  "ds": [
                    "他踢球踢得很好",
                    "他送了很贵的礼物",
                    "他跑得很快"
                  ]
                },
                {
                  "q": "「阳光照在脸上，格外明亮」表现了小宇怎样的心情？",
                  "a": "承认错误后轻松、坦然",
                  "ds": [
                    "害怕被批评",
                    "伤心难过",
                    "生气不服"
                  ]
                }
              ]
            }
          ]
        }
      },
      "5": {
        "up": {
          "poems": [
            {
              "title": "蝉",
              "author": "虞世南",
              "dynasty": "唐",
              "couplets": [
                [
                  "垂緌饮清露",
                  "流响出疏桐"
                ],
                [
                  "居高声自远",
                  "非是藉秋风"
                ]
              ]
            },
            {
              "title": "黄鹤楼送孟浩然之广陵",
              "author": "李白",
              "dynasty": "唐",
              "couplets": [
                [
                  "故人西辞黄鹤楼",
                  "烟花三月下扬州"
                ],
                [
                  "孤帆远影碧空尽",
                  "唯见长江天际流"
                ]
              ]
            },
            {
              "title": "乞巧",
              "author": "林杰",
              "dynasty": "唐",
              "couplets": [
                [
                  "七夕今宵看碧霄",
                  "牵牛织女渡河桥"
                ],
                [
                  "家家乞巧望秋月",
                  "穿尽红丝几万条"
                ]
              ]
            },
            {
              "title": "示儿",
              "author": "陆游",
              "dynasty": "宋",
              "couplets": [
                [
                  "死去元知万事空",
                  "但悲不见九州同"
                ],
                [
                  "王师北定中原日",
                  "家祭无忘告乃翁"
                ]
              ]
            },
            {
              "title": "题临安邸",
              "author": "林升",
              "dynasty": "宋",
              "couplets": [
                [
                  "山外青山楼外楼",
                  "西湖歌舞几时休"
                ],
                [
                  "暖风熏得游人醉",
                  "直把杭州作汴州"
                ]
              ]
            },
            {
              "title": "己亥杂诗",
              "author": "龚自珍",
              "dynasty": "清",
              "couplets": [
                [
                  "九州生气恃风雷",
                  "万马齐喑究可哀"
                ],
                [
                  "我劝天公重抖擞",
                  "不拘一格降人才"
                ]
              ]
            },
            {
              "title": "登鹳雀楼",
              "author": "王之涣",
              "dynasty": "唐",
              "couplets": [
                [
                  "白日依山尽",
                  "黄河入海流"
                ],
                [
                  "欲穷千里目",
                  "更上一层楼"
                ]
              ]
            },
            {
              "title": "山居秋暝",
              "author": "王维",
              "dynasty": "唐",
              "couplets": [
                [
                  "空山新雨后",
                  "天气晚来秋"
                ],
                [
                  "明月松间照",
                  "清泉石上流"
                ]
              ]
            },
            {
              "title": "枫桥夜泊",
              "author": "张继",
              "dynasty": "唐",
              "couplets": [
                [
                  "月落乌啼霜满天",
                  "江枫渔火对愁眠"
                ],
                [
                  "姑苏城外寒山寺",
                  "夜半钟声到客船"
                ]
              ]
            },
            {
              "title": "长相思",
              "author": "纳兰性德",
              "dynasty": "清",
              "couplets": [
                [
                  "山一程，水一程",
                  "身向榆关那畔行"
                ],
                [
                  "风一更，雪一更",
                  "聒碎乡心梦不成"
                ]
              ]
            },
            {
              "title": "观书有感（其一）",
              "author": "朱熹",
              "dynasty": "宋",
              "couplets": [
                [
                  "半亩方塘一鉴开",
                  "天光云影共徘徊"
                ],
                [
                  "问渠那得清如许",
                  "为有源头活水来"
                ]
              ]
            },
            {
              "title": "观书有感（其二）",
              "author": "朱熹",
              "dynasty": "宋",
              "couplets": [
                [
                  "昨夜江边春水生",
                  "艨艟巨舰一毛轻"
                ],
                [
                  "向来枉费推移力",
                  "此日中流自在行"
                ]
              ]
            }
          ]
        },
        "down": {
          "poems": [
            {
              "title": "四时田园杂兴（其三十一）",
              "author": "范成大",
              "dynasty": "宋",
              "couplets": [
                [
                  "昼出耘田夜绩麻",
                  "村庄儿女各当家"
                ],
                [
                  "童孙未解供耕织",
                  "也傍桑阴学种瓜"
                ]
              ]
            },
            {
              "title": "稚子弄冰",
              "author": "杨万里",
              "dynasty": "宋",
              "couplets": [
                [
                  "稚子金盆脱晓冰",
                  "彩丝穿取当银钲"
                ],
                [
                  "敲成玉磬穿林响",
                  "忽作玻璃碎地声"
                ]
              ]
            },
            {
              "title": "村晚",
              "author": "雷震",
              "dynasty": "宋",
              "couplets": [
                [
                  "草满池塘水满陂",
                  "山衔落日浸寒漪"
                ],
                [
                  "牧童归去横牛背",
                  "短笛无腔信口吹"
                ]
              ]
            },
            {
              "title": "从军行",
              "author": "王昌龄",
              "dynasty": "唐",
              "couplets": [
                [
                  "青海长云暗雪山",
                  "孤城遥望玉门关"
                ],
                [
                  "黄沙百战穿金甲",
                  "不破楼兰终不还"
                ]
              ]
            },
            {
              "title": "秋夜将晓出篱门迎凉有感",
              "author": "陆游",
              "dynasty": "宋",
              "couplets": [
                [
                  "三万里河东入海",
                  "五千仞岳上摩天"
                ],
                [
                  "遗民泪尽胡尘里",
                  "南望王师又一年"
                ]
              ]
            },
            {
              "title": "闻官军收河南河北",
              "author": "杜甫",
              "dynasty": "唐",
              "couplets": [
                [
                  "剑外忽传收蓟北",
                  "初闻涕泪满衣裳"
                ],
                [
                  "却看妻子愁何在",
                  "漫卷诗书喜欲狂"
                ]
              ]
            },
            {
              "title": "游子吟",
              "author": "孟郊",
              "dynasty": "唐",
              "couplets": [
                [
                  "慈母手中线",
                  "游子身上衣"
                ],
                [
                  "临行密密缝",
                  "意恐迟迟归"
                ]
              ]
            }
          ]
        },
        "common": {
          "idioms": [
            {
              "q": "把成语补充完整：理直气(　)",
              "a": "壮"
            },
            {
              "q": "把成语补充完整：(　)疲力尽",
              "a": "筋"
            },
            {
              "q": "把成语补充完整：应接不(　)",
              "a": "暇"
            },
            {
              "q": "把成语补充完整：(　)钉截铁",
              "a": "斩"
            },
            {
              "q": "把成语补充完整：一如(　)往",
              "a": "既"
            },
            {
              "q": "把成语补充完整：天(　)海角",
              "a": "涯"
            },
            {
              "q": "把成语补充完整：(　)独有偶",
              "a": "无"
            },
            {
              "q": "把成语补充完整：张灯结(　)",
              "a": "彩"
            },
            {
              "q": "把成语补充完整：心(　)诚服",
              "a": "悦"
            },
            {
              "q": "把成语补充完整：举世(　)名",
              "a": "闻"
            },
            {
              "q": "把成语补充完整：(　)口无言",
              "a": "哑"
            },
            {
              "q": "把成语补充完整：恋恋(　)舍",
              "a": "不"
            },
            {
              "q": "把成语补充完整：千(　)一发",
              "a": "钧"
            },
            {
              "q": "把成语补充完整：(　)然起敬",
              "a": "肃"
            },
            {
              "q": "把成语补充完整：脱(　)而出",
              "a": "颖"
            }
          ],
          "synonyms": [
            {
              "q": "「爱慕」的近义词是？",
              "a": "仰慕"
            },
            {
              "q": "「启迪」的近义词是？",
              "a": "启发"
            },
            {
              "q": "「蕴藏」的近义词是？",
              "a": "蕴含"
            },
            {
              "q": "「珍贵」的近义词是？",
              "a": "宝贵"
            },
            {
              "q": "「舒适」的近义词是？",
              "a": "舒服"
            },
            {
              "q": "「机灵」的近义词是？",
              "a": "机智"
            },
            {
              "q": "「幽静」的近义词是？",
              "a": "宁静"
            },
            {
              "q": "「嘱咐」的近义词是？",
              "a": "叮嘱"
            },
            {
              "q": "「保持」的近义词是？",
              "a": "维持"
            },
            {
              "q": "「筹划」的近义词是？",
              "a": "准备"
            }
          ],
          "antonyms": [
            {
              "q": "「普通」的反义词是？",
              "a": "特殊"
            },
            {
              "q": "「坚硬」的反义词是？",
              "a": "柔软"
            },
            {
              "q": "「稀罕」的反义词是？",
              "a": "常见"
            },
            {
              "q": "「鼓励」的反义词是？",
              "a": "打击"
            },
            {
              "q": "「谦虚」的反义词是？",
              "a": "骄傲"
            },
            {
              "q": "「节约」的反义词是？",
              "a": "浪费"
            },
            {
              "q": "「寂静」的反义词是？",
              "a": "喧闹"
            },
            {
              "q": "「清晰」的反义词是？",
              "a": "模糊"
            },
            {
              "q": "「勤勉」的反义词是？",
              "a": "懒惰"
            },
            {
              "q": "「集中」的反义词是？",
              "a": "分散"
            }
          ],
          "literature": [
            {
              "q": "《三打白骨精》出自哪部名著？",
              "a": "《西游记》"
            },
            {
              "q": "《桃园三结义》出自哪部名著？",
              "a": "《三国演义》"
            },
            {
              "q": "《武松打虎》出自哪部名著？",
              "a": "《水浒传》"
            },
            {
              "q": "《黛玉葬花》出自哪部名著？",
              "a": "《红楼梦》"
            },
            {
              "q": "「草船借箭」的故事出自哪部名著？",
              "a": "《三国演义》"
            },
            {
              "q": "《猴王出世》出自哪部名著？",
              "a": "《西游记》"
            },
            {
              "q": "「田忌赛马」的故事记载在古代哪部书里？",
              "a": "《史记》"
            },
            {
              "q": "五上「快乐读书吧」推荐阅读的是哪类故事？",
              "a": "民间故事"
            }
          ],
          "meanings": [
            {
              "q": "「安然无恙」中「恙」的意思是？",
              "a": "疾病",
              "ds": [
                "平安",
                "心情",
                "伤害"
              ]
            },
            {
              "q": "「不负众望」中「负」的意思是？",
              "a": "辜负",
              "ds": [
                "背",
                "依靠",
                "失败"
              ]
            },
            {
              "q": "「张冠李戴」中「冠」的意思是？",
              "a": "帽子",
              "ds": [
                "第一",
                "姓氏",
                "戴"
              ]
            },
            {
              "q": "「囫囵吞枣」中「囫囵」的意思是？",
              "a": "整个儿",
              "ds": [
                "吞咽",
                "圆圈",
                "破碎"
              ]
            },
            {
              "q": "「恍然大悟」中「悟」的意思是？",
              "a": "明白",
              "ds": [
                "睡觉",
                "忘记",
                "惊讶"
              ]
            },
            {
              "q": "「饱经风霜」中「饱」的意思是？",
              "a": "充分地、足足地",
              "ds": [
                "吃足了",
                "饱满",
                "满足"
              ]
            }
          ]
        }
      },
      "6": {
        "up": {
          "poems": [
            {
              "title": "宿建德江",
              "author": "孟浩然",
              "dynasty": "唐",
              "couplets": [
                [
                  "移舟泊烟渚",
                  "日暮客愁新"
                ],
                [
                  "野旷天低树",
                  "江清月近人"
                ]
              ]
            },
            {
              "title": "六月二十七日望湖楼醉书",
              "author": "苏轼",
              "dynasty": "宋",
              "couplets": [
                [
                  "黑云翻墨未遮山",
                  "白雨跳珠乱入船"
                ],
                [
                  "卷地风来忽吹散",
                  "望湖楼下水如天"
                ]
              ]
            },
            {
              "title": "西江月·夜行黄沙道中",
              "author": "辛弃疾",
              "dynasty": "宋",
              "couplets": [
                [
                  "明月别枝惊鹊",
                  "清风半夜鸣蝉"
                ],
                [
                  "稻花香里说丰年",
                  "听取蛙声一片"
                ]
              ]
            },
            {
              "title": "浪淘沙（其一）",
              "author": "刘禹锡",
              "dynasty": "唐",
              "couplets": [
                [
                  "九曲黄河万里沙",
                  "浪淘风簸自天涯"
                ],
                [
                  "如今直上银河去",
                  "同到牵牛织女家"
                ]
              ]
            },
            {
              "title": "江南春",
              "author": "杜牧",
              "dynasty": "唐",
              "couplets": [
                [
                  "千里莺啼绿映红",
                  "水村山郭酒旗风"
                ],
                [
                  "南朝四百八十寺",
                  "多少楼台烟雨中"
                ]
              ]
            },
            {
              "title": "书湖阴先生壁",
              "author": "王安石",
              "dynasty": "宋",
              "couplets": [
                [
                  "茅檐长扫净无苔",
                  "花木成畦手自栽"
                ],
                [
                  "一水护田将绿绕",
                  "两山排闼送青来"
                ]
              ]
            },
            {
              "title": "过故人庄",
              "author": "孟浩然",
              "dynasty": "唐",
              "couplets": [
                [
                  "故人具鸡黍",
                  "邀我至田家"
                ],
                [
                  "绿树村边合",
                  "青山郭外斜"
                ]
              ]
            }
          ]
        },
        "down": {
          "poems": [
            {
              "title": "寒食",
              "author": "韩翃",
              "dynasty": "唐",
              "couplets": [
                [
                  "春城无处不飞花",
                  "寒食东风御柳斜"
                ],
                [
                  "日暮汉宫传蜡烛",
                  "轻烟散入五侯家"
                ]
              ]
            },
            {
              "title": "迢迢牵牛星",
              "author": "佚名",
              "dynasty": "汉",
              "couplets": [
                [
                  "迢迢牵牛星",
                  "皎皎河汉女"
                ],
                [
                  "盈盈一水间",
                  "脉脉不得语"
                ]
              ]
            },
            {
              "title": "十五夜望月",
              "author": "王建",
              "dynasty": "唐",
              "couplets": [
                [
                  "中庭地白树栖鸦",
                  "冷露无声湿桂花"
                ],
                [
                  "今夜月明人尽望",
                  "不知秋思落谁家"
                ]
              ]
            },
            {
              "title": "马诗",
              "author": "李贺",
              "dynasty": "唐",
              "couplets": [
                [
                  "大漠沙如雪",
                  "燕山月似钩"
                ],
                [
                  "何当金络脑",
                  "快走踏清秋"
                ]
              ]
            },
            {
              "title": "石灰吟",
              "author": "于谦",
              "dynasty": "明",
              "couplets": [
                [
                  "千锤万凿出深山",
                  "烈火焚烧若等闲"
                ],
                [
                  "粉骨碎身浑不怕",
                  "要留清白在人间"
                ]
              ]
            },
            {
              "title": "竹石",
              "author": "郑燮",
              "dynasty": "清",
              "couplets": [
                [
                  "咬定青山不放松",
                  "立根原在破岩中"
                ],
                [
                  "千磨万击还坚劲",
                  "任尔东西南北风"
                ]
              ]
            },
            {
              "title": "长歌行（节选）",
              "author": "汉乐府",
              "dynasty": "汉",
              "couplets": [
                [
                  "青青园中葵",
                  "朝露待日晞"
                ],
                [
                  "少壮不努力",
                  "老大徒伤悲"
                ]
              ]
            }
          ]
        },
        "common": {
          "polyphones": [
            {
              "q": "「勉强」中「强」的读音是？",
              "a": "qiǎng"
            },
            {
              "q": "「强大」中「强」的读音是？",
              "a": "qiáng"
            },
            {
              "q": "「提供」中「供」的读音是？",
              "a": "gōng"
            },
            {
              "q": "「供品」中「供」的读音是？",
              "a": "gòng"
            }
          ],
          "synonyms": [
            {
              "q": "「依偎」的近义词是？",
              "a": "依靠"
            },
            {
              "q": "「凄凉」的近义词是？",
              "a": "凄惨"
            },
            {
              "q": "「郑重」的近义词是？",
              "a": "庄重"
            },
            {
              "q": "「慷慨」的近义词是？",
              "a": "大方"
            },
            {
              "q": "「雄伟」的近义词是？",
              "a": "雄壮"
            },
            {
              "q": "「瑰宝」的近义词是？",
              "a": "珍宝"
            },
            {
              "q": "「恳切」的近义词是？",
              "a": "诚恳"
            },
            {
              "q": "「叹息」的近义词是？",
              "a": "叹气"
            },
            {
              "q": "「疲惫」的近义词是？",
              "a": "疲乏"
            }
          ],
          "antonyms": [
            {
              "q": "「慷慨」的反义词是？",
              "a": "吝啬"
            },
            {
              "q": "「沮丧」的反义词是？",
              "a": "振奋"
            },
            {
              "q": "「熟悉」的反义词是？",
              "a": "陌生"
            },
            {
              "q": "「嘈杂」的反义词是？",
              "a": "安静"
            },
            {
              "q": "「庄重」的反义词是？",
              "a": "轻浮"
            },
            {
              "q": "「精巧」的反义词是？",
              "a": "粗糙"
            },
            {
              "q": "「清脆」的反义词是？",
              "a": "沙哑"
            },
            {
              "q": "「笔直」的反义词是？",
              "a": "弯曲"
            },
            {
              "q": "「短暂」的反义词是？",
              "a": "漫长"
            }
          ],
          "idioms": [
            {
              "q": "把成语补充完整：见微知（　）",
              "a": "著"
            },
            {
              "q": "把成语补充完整：司空见（　）",
              "a": "惯"
            },
            {
              "q": "把成语补充完整：赴汤蹈（　）",
              "a": "火"
            },
            {
              "q": "把成语补充完整：精兵简（　）",
              "a": "政"
            },
            {
              "q": "把成语补充完整：全神(　)注",
              "a": "贯"
            },
            {
              "q": "把成语补充完整：独出心(　)",
              "a": "裁"
            },
            {
              "q": "把成语补充完整：千(　)万缕",
              "a": "丝"
            },
            {
              "q": "把成语补充完整：技高一(　)",
              "a": "筹"
            },
            {
              "q": "把成语补充完整：腾云(　)雾",
              "a": "驾"
            }
          ],
          "literature": [
            {
              "q": "《鲁滨逊漂流记》的作者是？",
              "a": "丹尼尔·笛福"
            },
            {
              "q": "《汤姆·索亚历险记》的作者是？",
              "a": "马克·吐温"
            },
            {
              "q": "《骑鹅旅行记》的作者是？",
              "a": "塞尔玛·拉格洛芙"
            },
            {
              "q": "《伯牙鼓琴》中善于听琴、懂得伯牙琴声的是谁？",
              "a": "锺子期"
            },
            {
              "q": "《书戴嵩画牛》的作者是？",
              "a": "苏轼"
            },
            {
              "q": "《学弈》出自古代哪部书？",
              "a": "《孟子》"
            },
            {
              "q": "《两小儿辩日》出自古代哪部书？",
              "a": "《列子》"
            }
          ],
          "meanings": [
            {
              "q": "「锲而不舍」中「锲」的意思是？",
              "a": "雕刻",
              "ds": [
                "放弃",
                "休息",
                "观察"
              ]
            },
            {
              "q": "「走马观花」中「走」的意思是？",
              "a": "跑",
              "ds": [
                "步行",
                "离开",
                "行走"
              ]
            },
            {
              "q": "「不以为然」中「然」的意思是？",
              "a": "对",
              "ds": [
                "这样",
                "燃烧",
                "然而"
              ]
            },
            {
              "q": "「居高临下」中「临」的意思是？",
              "a": "面对、朝着",
              "ds": [
                "来到",
                "靠近",
                "到来"
              ]
            },
            {
              "q": "「斩钉截铁」中「截」的意思是？",
              "a": "切断",
              "ds": [
                "拦截",
                "一段",
                "截止"
              ]
            },
            {
              "q": "「聚精会神」中「会」的意思是？",
              "a": "集中",
              "ds": [
                "会面",
                "会议",
                "学会"
              ]
            },
            {
              "q": "「赞叹不已」中「已」的意思是？",
              "a": "停止",
              "ds": [
                "已经",
                "后来",
                "太过"
              ]
            },
            {
              "q": "「目不转睛」中「睛」的意思是？",
              "a": "眼珠",
              "ds": [
                "眼睛",
                "盯看",
                "目光"
              ]
            }
          ],
          "reading": [
            {
              "title": "修复旧钟",
              "passage": "街角有一家钟表店，店主是一位头发花白的老人。一天，一个孩子抱来一只停摆的旧钟。老人没有急着拆开，而是先听钟摆的声音，又仔细观察齿轮。找到一粒松动的螺丝后，他轻轻拧紧，钟声很快重新响起。孩子问他怎么这么快找到问题，老人笑着说：「先耐心观察，答案常常就在细节里。」",
              "questions": [
                {
                  "q": "老人修钟前先做了什么？",
                  "a": "听声音并观察齿轮",
                  "ds": [
                    "马上更换钟表",
                    "询问孩子钟的价格",
                    "把钟拆成所有零件"
                  ]
                },
                {
                  "q": "旧钟停摆的原因是什么？",
                  "a": "一粒螺丝松动",
                  "ds": [
                    "钟摆丢了",
                    "齿轮全部断裂",
                    "钟面进水了"
                  ]
                },
                {
                  "q": "短文告诉我们什么？",
                  "a": "耐心观察细节有助于发现问题",
                  "ds": [
                    "旧物都无法修理",
                    "做事越快越好",
                    "遇到问题要立刻放弃"
                  ]
                }
              ]
            }
          ]
        }
      }
    }
  }
};

const BANK_TEMPLATE = {
  "pinyin": {
    "desc": "自定义汉字拼音题（给汉字选拼音 / 给拼音选汉字）。拼音属人教版一年级上册",
    "example": [
      {
        "h": "明",
        "p": "míng"
      },
      {
        "h": "亮",
        "p": "liàng"
      }
    ]
  },
  "english": {
    "desc": "自定义英语词汇：en=英文, zh=中文, grade=建议年级(1-6), volume=册别(up=上册/down=下册，可选)",
    "example": [
      {
        "en": "dragon",
        "zh": "龙",
        "grade": 3,
        "volume": "up"
      },
      {
        "en": "candy",
        "zh": "糖果",
        "grade": 2
      }
    ]
  },
  "math": {
    "desc": "自定义数学题：q=题目, a=答案, kp=知识点标签(参考 math.catalog), volume=册别(up/down，可选)",
    "example": [
      {
        "q": "小明有12颗糖，分给同学一半，还剩几颗？",
        "a": "6",
        "kp": "应用题",
        "volume": "up"
      }
    ]
  },
  "chinese": {
    "desc": "自定义语文题：q=题目, a=答案, kp=知识点标签, options=选项数组(可选，填则为四选一选择题), passage=短文(可选), volume=册别(up/down，可选)",
    "example": [
      {
        "q": "「空山不见人」的下一句是？",
        "a": "但闻人语响",
        "options": [
          "但闻人语响",
          "复照青苔上",
          "只缘身在此山中",
          "露似真珠月似弓"
        ],
        "kp": "古诗补句",
        "volume": "up"
      }
    ]
  }
};

export {
  BANKS,
  BANK_TEMPLATE
};
