/**
 * Grade 9 GFI Data - FULL EDITION
 * Comprehensive vocabulary and grammar for Units 1-14.
 */

const VOCAB_DATA = [
    // Unit 1
    { id: 'u1_1', unit: 1, word: 'textbook', phonetic: '/ˈtekstbʊk/', meaning: '教科书；课本', type: 'n' },
    { id: 'u1_2', unit: 1, word: 'conversation', phonetic: '/ˌkɒnvəˈseɪʃn/', meaning: '交谈；谈话', type: 'n' },
    { id: 'u1_3', unit: 1, word: 'aloud', phonetic: '/əˈlaʊd/', meaning: '大声地；出声地', type: 'adv' },
    { id: 'u1_4', unit: 1, word: 'pronunciation', phonetic: '/prəˌnʌnsiˈeɪʃn/', meaning: '发音；读音', type: 'n' },
    { id: 'u1_5', unit: 1, word: 'sentence', phonetic: '/ˈsentəns/', meaning: '句子', type: 'n' },
    { id: 'u1_6', unit: 1, word: 'patient', phonetic: '/ˈpeɪʃnt/', meaning: '有耐心的 n.病人', type: 'adj/n' },
    { id: 'u1_7', unit: 1, word: 'expression', phonetic: '/ɪkˈspreʃn/', meaning: '表情；表达方式', type: 'n' },
    { id: 'u1_8', unit: 1, word: 'discover', phonetic: '/dɪˈskʌvə(r)/', meaning: '发现；发觉', type: 'v' },
    { id: 'u1_9', unit: 1, word: 'secret', phonetic: '/ˈsiːkrət/', meaning: '秘密；秘诀', type: 'n/adj' },
    { id: 'u1_10', unit: 1, word: 'grammar', phonetic: '/ˈɡræmə(r)/', meaning: '语法', type: 'n' },

    // Unit 2
    { id: 'u2_1', unit: 2, word: 'lantern', phonetic: '/ˈlæntən/', meaning: '灯笼', type: 'n' },
    { id: 'u2_2', unit: 2, word: 'stranger', phonetic: '/ˈstreɪndʒə(r)/', meaning: '陌生人', type: 'n' },
    { id: 'u2_3', unit: 2, word: 'relative', phonetic: '/ˈrelətɪv/', meaning: '亲属；亲戚', type: 'n' },
    { id: 'u2_4', unit: 2, word: 'pound', phonetic: '/paʊnd/', meaning: '磅；英镑', type: 'n' },
    { id: 'u2_5', unit: 2, word: 'folk', phonetic: '/fəʊk/', meaning: '民间的；民俗的', type: 'adj' },
    { id: 'u2_6', unit: 2, word: 'goddess', phonetic: '/ˈɡɒdes/', meaning: '女神', type: 'n' },
    { id: 'u2_7', unit: 2, word: 'dessert', phonetic: '/dɪˈzɜːt/', meaning: '甜点', type: 'n' },
    { id: 'u2_8', unit: 2, word: 'admire', phonetic: '/ədˈmaɪə(r)/', meaning: '欣赏；仰慕', type: 'v' },
    { id: 'u2_9', unit: 2, word: 'ghost', phonetic: '/ɡəʊst/', meaning: '鬼；鬼魂', type: 'n' },
    { id: 'u2_10', unit: 2, word: 'trick', phonetic: '/trɪk/', meaning: '诡计；花招', type: 'n' },

    // Unit 3
    { id: 'u3_1', unit: 3, word: 'restroom', phonetic: '/ˈrestruːm/', meaning: '洗手间', type: 'n' },
    { id: 'u3_2', unit: 3, word: 'stamp', phonetic: '/stæmp/', meaning: '邮票', type: 'n' },
    { id: 'u3_3', unit: 3, word: 'postcard', phonetic: '/ˈpəʊstkɑːd/', meaning: '明信片', type: 'n' },
    { id: 'u3_4', unit: 3, word: 'pardon', phonetic: '/ˈpɑːdn/', meaning: '原谅；请再说一遍', type: 'v/interj' },
    { id: 'u3_5', unit: 3, word: 'normally', phonetic: '/ˈnɔːməli/', meaning: '通常；正常地', type: 'adv' },
    { id: 'u3_6', unit: 3, word: 'rush', phonetic: '/rʌʃ/', meaning: '仓促；急促', type: 'v/n' },
    { id: 'u3_7', unit: 3, word: 'suggest', phonetic: '/səˈdʒest/', meaning: '建议；提议', type: 'v' },
    { id: 'u3_8', unit: 3, word: 'central', phonetic: '/ˈsentrəl/', meaning: '中央的', type: 'adj' },
    { id: 'u3_9', unit: 3, word: 'mail', phonetic: '/meɪl/', meaning: '邮件 v.邮寄', type: 'n' },
    { id: 'u3_10', unit: 3, word: 'fascinating', phonetic: '/ˈfæsɪneɪtɪŋ/', meaning: '迷人的', type: 'adj' },

    // Unit 4
    { id: 'u4_1', unit: 4, word: 'humorous', phonetic: '/ˈhjuːmərəs/', meaning: '幽默的', type: 'adj' },
    { id: 'u4_2', unit: 4, word: 'silent', phonetic: '/ˈsaɪlənt/', meaning: '沉默的', type: 'adj' },
    { id: 'u4_3', unit: 4, word: 'helpful', phonetic: '/ˈhelpfl/', meaning: '有帮助的', type: 'adj' },
    { id: 'u4_4', unit: 4, word: 'score', phonetic: '/skɔː(r)/', meaning: '得分', type: 'v/n' },
    { id: 'u4_5', unit: 4, word: 'background', phonetic: '/ˈbækgraʊnd/', meaning: '背景', type: 'n' },
    { id: 'u4_6', unit: 4, word: 'interview', phonetic: '/ˈɪntəvjuː/', meaning: '采访；面试', type: 'v/n' },
    { id: 'u4_7', unit: 4, word: 'private', phonetic: '/ˈpraɪvət/', meaning: '私人的', type: 'adj' },
    { id: 'u4_8', unit: 4, word: 'guard', phonetic: '/ɡɑːd/', meaning: '守卫', type: 'n/v' },
    { id: 'u4_9', unit: 4, word: 'require', phonetic: '/rɪˈkwaɪə(r)/', meaning: '需要；要求', type: 'v' },
    { id: 'u4_10', unit: 4, word: 'influence', phonetic: '/ˈɪnfluəns/', meaning: '影响', type: 'n/v' },

    // Unit 5
    { id: 'u5_1', unit: 5, word: 'material', phonetic: '/məˈtɪəriəl/', meaning: '材料', type: 'n' },
    { id: 'u5_2', unit: 5, word: 'chopsticks', phonetic: '/ˈtʃɒpstɪks/', meaning: '筷子', type: 'n' },
    { id: 'u5_3', unit: 5, word: 'cotton', phonetic: '/ˈkɒtn/', meaning: '棉花', type: 'n' },
    { id: 'u5_4', unit: 5, word: 'steel', phonetic: '/stiːl/', meaning: '钢', type: 'n' },
    { id: 'u5_5', unit: 5, word: 'leaf', phonetic: '/liːf/', meaning: '叶子', type: 'n' },
    { id: 'u5_6', unit: 5, word: 'produce', phonetic: '/prəˈdjuːs/', meaning: '生产', type: 'v' },
    { id: 'u5_7', unit: 5, word: 'widely', phonetic: '/ˈwaɪdli/', meaning: '广泛地', type: 'adv' },
    { id: 'u5_8', unit: 5, word: 'process', phonetic: '/ˈprəʊses/', meaning: '过程 v.加工', type: 'n' },
    { id: 'u5_9', unit: 5, word: 'product', phonetic: '/ˈprɒdʌkt/', meaning: '产品', type: 'n' },
    { id: 'u5_10', unit: 5, word: 'France', phonetic: '/frɑːns/', meaning: '法国', type: 'n' },

    // Unit 6
    { id: 'u6_1', unit: 6, word: 'invention', phonetic: '/ɪnˈvenʃn/', meaning: '发明', type: 'n' },
    { id: 'u6_2', unit: 6, word: 'instrument', phonetic: '/ˈɪnstrʊmənt/', meaning: '仪器；乐器', type: 'n' },
    { id: 'u6_3', unit: 6, word: 'suddenly', phonetic: '/ˈsʌdnli/', meaning: '突然', type: 'adv' },
    { id: 'u6_4', unit: 6, word: 'bell', phonetic: '/bel/', meaning: '钟；铃', type: 'n' },
    { id: 'u6_5', unit: 6, word: 'cookie', phonetic: '/ˈkʊki/', meaning: '曲奇饼', type: 'n' },
    { id: 'u6_6', unit: 6, word: 'musical', phonetic: '/ˈmjuːzɪkl/', meaning: '音乐的', type: 'adj' },
    { id: 'u6_7', unit: 6, word: 'mistake', phonetic: '/mɪˈsteɪk/', meaning: '错误', type: 'n' },
    { id: 'u6_8', unit: 6, word: 'divide', phonetic: '/dɪˈvaɪd/', meaning: '分开', type: 'v' },
    { id: 'u6_9', unit: 6, word: 'purpose', phonetic: '/ˈpɜːpəs/', meaning: '目的', type: 'n' },
    { id: 'u6_10', unit: 6, word: 'low', phonetic: '/ləʊ/', meaning: '低的', type: 'adj' },

    // Unit 7
    { id: 'u7_1', unit: 7, word: 'license', phonetic: '/ˈlaɪsns/', meaning: '执照', type: 'n' },
    { id: 'u7_2', unit: 7, word: 'safety', phonetic: '/ˈseɪfti/', meaning: '安全', type: 'n' },
    { id: 'u7_3', unit: 7, word: 'smoke', phonetic: '/sməʊk/', meaning: '吸烟；烟', type: 'v/n' },
    { id: 'u7_4', unit: 7, word: 'earring', phonetic: '/ˈɪərɪŋ/', meaning: '耳环', type: 'n' },
    { id: 'u7_5', unit: 7, word: 'awful', phonetic: '/ˈɔːfl/', meaning: '糟糕的', type: 'adj' },
    { id: 'u7_6', unit: 7, word: 'teenager', phonetic: '/ˈtiːneɪdʒə(r)/', meaning: '青少年', type: 'n' },
    { id: 'u7_7', unit: 7, word: 'regret', phonetic: '/rɪˈɡret/', meaning: '后悔；遗憾', type: 'v/n' },
    { id: 'u7_8', unit: 7, word: 'poem', phonetic: '/ˈpəʊɪm/', meaning: '诗', type: 'n' },
    { id: 'u7_9', unit: 7, word: 'field', phonetic: '/fiːld/', meaning: '田野；领域', type: 'n' },
    { id: 'u7_10', unit: 7, word: 'hug', phonetic: '/hʌɡ/', meaning: '拥抱', type: 'v/n' },

    // Unit 8
    { id: 'u8_1', unit: 8, word: 'whose', phonetic: '/huːz/', meaning: '谁的', type: 'adj/pron' },
    { id: 'u8_2', unit: 8, word: 'truck', phonetic: '/trʌk/', meaning: '卡车', type: 'n' },
    { id: 'u8_3', unit: 8, word: 'rabbit', phonetic: '/ˈræbɪt/', meaning: '兔子', type: 'n' },
    { id: 'u8_4', unit: 8, word: 'valuable', phonetic: '/ˈvæljuəbl/', meaning: '贵重的', type: 'adj' },
    { id: 'u8_5', unit: 8, word: 'noise', phonetic: '/nɔɪz/', meaning: '噪音', type: 'n' },
    { id: 'u8_6', unit: 8, word: 'happen', phonetic: '/ˈhæpən/', meaning: '发生', type: 'v' },
    { id: 'u8_7', unit: 8, word: 'uneasy', phonetic: '/ʌnˈiːzi/', meaning: '心神不安的', type: 'adj' },
    { id: 'u8_8', unit: 8, word: 'sleepy', phonetic: '/ˈsliːpi/', meaning: '困倦的', type: 'adj' },
    { id: 'u8_9', unit: 8, word: 'honor', phonetic: '/ˈɒnə(r)/', meaning: '荣誉 v.致敬', type: 'n/v' },
    { id: 'u8_10', unit: 8, word: 'ancestor', phonetic: '/ˈænsestə(r)/', meaning: '祖先', type: 'n' },

    // Unit 9
    { id: 'u9_1', unit: 9, word: 'prefer', phonetic: '/prɪˈfɜː(r)/', meaning: '更喜欢', type: 'v' },
    { id: 'u9_2', unit: 9, word: 'lyrics', phonetic: '/ˈlɪrɪks/', meaning: '歌词', type: 'n' },
    { id: 'u9_3', unit: 9, word: 'Australian', phonetic: '/ɒˈstreɪliən/', meaning: '澳大利亚的', type: 'adj/n' },
    { id: 'u9_4', unit: 9, word: 'electronic', phonetic: '/ɪˌlekˈtrɒnɪk/', meaning: '电子的', type: 'adj' },
    { id: 'u9_5', unit: 9, word: 'suppose', phonetic: '/səˈpəʊz/', meaning: '猜想；假设', type: 'v' },
    { id: 'u9_6', unit: 9, word: 'smooth', phonetic: '/smuːð/', meaning: '光滑的；平坦的', type: 'adj' },
    { id: 'u9_7', unit: 9, word: 'spare', phonetic: '/speə(r)/', meaning: '业余的；备用的', type: 'adj/v' },
    { id: 'u9_8', unit: 9, word: 'director', phonetic: '/dəˈrektə(r)/', meaning: '导演', type: 'n' },
    { id: 'u9_9', unit: 9, word: 'case', phonetic: '/keɪs/', meaning: '情况；案例', type: 'n' },
    { id: 'u9_10', unit: 9, word: 'war', phonetic: '/wɔː(r)/', meaning: '战争', type: 'n' },

    // Unit 10
    { id: 'u10_1', unit: 10, word: 'custom', phonetic: '/ˈkʌstəm/', meaning: '风俗', type: 'n' },
    { id: 'u10_2', unit: 10, word: 'bow', phonetic: '/baʊ/', meaning: '鞠躬', type: 'v/n' },
    { id: 'u10_3', unit: 10, word: 'kiss', phonetic: '/kɪs/', meaning: '亲吻', type: 'v/n' },
    { id: 'u10_4', unit: 10, word: 'greet', phonetic: '/ɡriːt/', meaning: '问候；打招呼', type: 'v' },
    { id: 'u10_5', unit: 10, word: 'relaxed', phonetic: '/rɪˈlækst/', meaning: '轻松的', type: 'adj' },
    { id: 'u10_6', unit: 10, word: 'value', phonetic: '/ˈvæljuː/', meaning: '价值 v.重视', type: 'n/v' },
    { id: 'u10_7', unit: 10, word: 'capital', phonetic: '/ˈkæpɪtl/', meaning: '首都', type: 'n' },
    { id: 'u10_8', unit: 10, word: 'season', phonetic: '/ˈsiːzn/', meaning: '季节', type: 'n' },
    { id: 'u10_9', unit: 10, word: 'empty', phonetic: '/ˈemti/', meaning: '空的', type: 'adj' },
    { id: 'u10_10', unit: 10, word: 'mad', phonetic: '/mæd/', meaning: '疯狂的；生气', type: 'adj' },

    // Unit 11
    { id: 'u11_1', unit: 11, word: 'rather', phonetic: '/ˈrɑːðə(r)/', meaning: '相当', type: 'adv' },
    { id: 'u11_2', unit: 11, word: 'lately', phonetic: '/ˈleɪtli/', meaning: '最近', type: 'adv' },
    { id: 'u11_3', unit: 11, word: 'friendship', phonetic: '/ˈfrendʃɪp/', meaning: '友谊', type: 'n' },
    { id: 'u11_4', unit: 11, word: 'power', phonetic: '/ˈpaʊə(r)/', meaning: '权力；力量', type: 'n' },
    { id: 'u11_5', unit: 11, word: 'fame', phonetic: '/feɪm/', meaning: '名声', type: 'n' },
    { id: 'u11_6', unit: 11, word: 'pale', phonetic: '/peɪl/', meaning: '苍白的', type: 'adj' },
    { id: 'u11_7', unit: 11, word: 'examine', phonetic: '/ɪɡˈzæmɪn/', meaning: '检查；考试', type: 'v' },
    { id: 'u11_8', unit: 11, word: 'wealth', phonetic: '/welθ/', meaning: '财富', type: 'n' },
    { id: 'u11_9', unit: 11, word: 'agree', phonetic: '/əˈɡriː/', meaning: '同意', type: 'v' },
    { id: 'u11_10', unit: 11, word: 'fault', phonetic: '/fɔːlt/', meaning: '过失；缺点', type: 'n' },

    // Unit 12
    { id: 'u12_1', unit: 12, word: 'unexpected', phonetic: '/ˌʌnɪkˈspektɪd/', meaning: '意想不到的', type: 'adj' },
    { id: 'u12_2', unit: 12, word: 'backpack', phonetic: '/ˈbækpæk/', meaning: '背包', type: 'n' },
    { id: 'u12_3', unit: 12, word: 'oversleep', phonetic: '/ˌəʊvəˈsliːp/', meaning: '睡过头', type: 'v' },
    { id: 'u12_4', unit: 12, word: 'airport', phonetic: '/ˈeəpɔːt/', meaning: '机场', type: 'n' },
    { id: 'u12_5', unit: 12, word: 'alive', phonetic: '/əˈlaɪv/', meaning: '活着的', type: 'adj' },
    { id: 'u12_6', unit: 12, word: 'market', phonetic: '/ˈmɑːkɪt/', meaning: '市场', type: 'n' },
    { id: 'u12_7', unit: 12, word: 'fool', phonetic: '/fuːl/', meaning: '愚弄；傻瓜', type: 'v/n' },
    { id: 'u12_8', unit: 12, word: 'announce', phonetic: '/əˈnaʊns/', meaning: '宣布', type: 'v' },
    { id: 'u12_9', unit: 12, word: 'lady', phonetic: '/ˈleɪdi/', meaning: '女士', type: 'n' },
    { id: 'u12_10', unit: 12, word: 'disappear', phonetic: '/ˌdɪsəˈpɪə(r)/', meaning: '消失', type: 'v' },

    // Unit 13
    { id: 'u13_1', unit: 13, word: 'litter', phonetic: '/ˈlɪtə(r)/', meaning: '乱扔垃圾；垃圾', type: 'v/n' },
    { id: 'u13_2', unit: 13, word: 'cruel', phonetic: '/ˈkruːəl/', meaning: '残酷的', type: 'adj' },
    { id: 'u13_3', unit: 13, word: 'harmful', phonetic: '/ˈhɑːmfl/', meaning: '有害的', type: 'adj' },
    { id: 'u13_4', unit: 13, word: 'industry', phonetic: '/ˈɪndəstri/', meaning: '工业', type: 'n' },
    { id: 'u13_5', unit: 13, word: 'scientific', phonetic: '/ˌsaɪənˈtɪfɪk/', meaning: '科学的', type: 'adj' },
    { id: 'u13_6', unit: 13, word: 'useful', phonetic: '/ˈjuːsfl/', meaning: '有用的', type: 'adj' },
    { id: 'u13_7', unit: 13, word: 'recycle', phonetic: '/ˌriːˈsaɪkl/', meaning: '回收利用', type: 'v' },
    { id: 'u13_8', unit: 13, word: 'bottom', phonetic: '/ˈbɒtəm/', meaning: '底部', type: 'n' },
    { id: 'u13_9', unit: 13, word: 'plastic', phonetic: '/ˈplæstɪk/', meaning: '塑料', type: 'n/adj' },
    { id: 'u13_10', unit: 13, word: 'inspire', phonetic: '/ɪnˈspaɪə(r)/', meaning: '鼓舞；激励', type: 'v' },

    // Unit 14
    { id: 'u14_1', unit: 14, word: 'survey', phonetic: '/ˈsɜːveɪ/', meaning: '调查', type: 'n' },
    { id: 'u14_2', unit: 14, word: 'standard', phonetic: '/ˈstændəd/', meaning: '标准', type: 'n' },
    { id: 'u14_3', unit: 14, word: 'degree', phonetic: '/dɪˈɡriː/', meaning: '度数；学位', type: 'n' },
    { id: 'u14_4', unit: 14, word: 'ceremony', phonetic: '/ˈserəməni/', meaning: '典礼；仪式', type: 'n' },
    { id: 'u14_5', unit: 14, word: 'congratulate', phonetic: '/kənˈɡrætʃuleɪt/', meaning: '祝贺', type: 'v' },
    { id: 'u14_6', unit: 14, word: 'thirsty', phonetic: '/ˈθɜːsti/', meaning: '口渴的', type: 'adj' },
    { id: 'u14_7', unit: 14, word: 'thankful', phonetic: '/ˈθæŋkfl/', meaning: '心存感激的', type: 'adj' },
    { id: 'u14_8', unit: 14, word: 'task', phonetic: '/tɑːsk/', meaning: '任务', type: 'n' },
    { id: 'u14_9', unit: 14, word: 'ahead', phonetic: '/əˈhed/', meaning: '向前的；提前', type: 'adv' },
    { id: 'u14_10', unit: 14, word: 'separately', phonetic: '/ˈseprətli/', meaning: '单独地；分离地', type: 'adv' }
];

const GRAMMAR_DATA = [
    // Unit 1
    { id: 'g1_1', unit: 1, point: 'by doing sth', question: 'How do you study English? I study ___ watching movies.', options: ['by', 'in', 'on', 'with'], answer: 'by', explanation: 'by + doing 表示通过某种方式。' },
    // Unit 2
    { id: 'g2_1', unit: 2, point: 'Objective Clauses (that)', question: 'I believe ___ reading is the best way to learn.', options: ['that', 'which', 'what', 'who'], answer: 'that', explanation: '宾语从句 that 引导。' },
    // Unit 3
    { id: 'g3_1', unit: 3, point: 'Polite Requests', question: 'Could you tell me ___ to the library?', options: ['how to get', 'how get', 'to get', 'how getting'], answer: 'how to get', explanation: '特殊疑问句 + 不定式。' },
    // Unit 4
    { id: 'g4_1', unit: 4, point: 'used to', question: 'I ___ be afraid of the dark, but now I am brave.', options: ['used to', 'use to', 'was used to', 'get used to'], answer: 'used to', explanation: 'used to + do 表示过去常常。' },
    // Unit 5
    { id: 'g5_1', unit: 5, point: 'Passive Voice', question: 'Those products ___ in China.', options: ['are made', 'is made', 'was made', 'make'], answer: 'are made', explanation: '一般现在时态的被动语态。' },
    // Unit 11
    { id: 'g11_1', unit: 11, point: 'rather than', question: 'He prefers to stay home ___ go out.', options: ['rather than', 'instead', 'than', 'to'], answer: 'rather than', explanation: 'rather than 表示“而不是”。' },
    // Unit 12
    { id: 'g12_1', unit: 12, point: 'Past Perfect', question: 'By the time I got home, she ___ already left.', options: ['had', 'has', 'have', 'is'], answer: 'had', explanation: '过去完成时：过去之过去。' }
];

if (typeof module !== 'undefined') {
    module.exports = { VOCAB_DATA, GRAMMAR_DATA };
}
