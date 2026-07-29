// ===== Hero 泡泡贴纸点击爆裂 =====

// 泡泡音效（Web Audio API 合成，无需外部文件）
let audioCtx = null;

function playPopSound() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;

  // 主音：低频短促下沉，音量小（只做打底）
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(380, now);
  osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.1);

  // 柔和气声：模拟真实气泡破裂的"噗"
  const bufferSize = audioCtx.sampleRate * 0.06;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.2, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioCtx.destination);
  noise.start(now);
}

function playRespawnSound() {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;

  // 频率上升模拟泡泡浮起的"咕嘟"，音量更轻
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

document.querySelectorAll('.hero-sticker').forEach(sticker => {
  sticker.addEventListener('click', () => {
    if (sticker.classList.contains('popped') || sticker.classList.contains('respawning')) return;

    // 点爆 + 音效
    sticker.classList.add('popped');
    playPopSound();

    // 4秒后重生
    setTimeout(() => {
      sticker.classList.remove('popped');
      sticker.classList.add('respawning');
      playRespawnSound();

      // 重生动画结束后恢复
      setTimeout(() => {
        sticker.classList.remove('respawning');
      }, 600);
    }, 4000);
  });
});

// ===== 活动详情浮层 =====
const activityData = {
  student1: {
    tag: '品牌活动',
    title: '留守儿童走访慰问',
    image: 'images/real-student1.jpg',
    desc: '深入山区走访留守儿童家庭，为孩子们送去生活物资、学习用品和温暖的关怀。志愿者们逐户了解孩子们的实际困难，建立长期帮扶档案，确保每一份爱心都能精准送达。多年来，足迹遍布赞皇、行唐、灵寿等偏远山区，累计走访慰问数百个困难家庭。'
  },
  student2: {
    tag: '特别活动',
    title: '春节礼包大派送',
    image: 'images/real-student2.png',
    desc: '每年春节前夕，组织志愿者为困难家庭准备丰厚的年货礼包，包含米面油、新衣物、春联、年货等物资，让他们过上一个温暖祥和的新年。这是向日葵爱心公益组织持续多年的品牌活动，每年惠及上百个困难家庭，传递着社会大家庭的温暖与关爱。'
  },
  zoo1: {
    tag: '长期项目',
    title: '圆山里孩子进城梦',
    image: 'images/real-zoo1.jpg',
    desc: '带领山区孩子走出大山，走进城市参观动物园、博物馆、科技馆等场所，开拓视野、增长见识。许多孩子第一次见到高楼大厦、第一次走进动物园，眼中满是对世界的好奇与憧憬。这个项目不仅圆了孩子们的进城梦，更在他们心中种下了追求美好生活的种子。'
  },
  zoo6: {
    tag: '团队风采',
    title: '葵花籽志愿者们',
    image: 'images/real-zoo6.jpg',
    desc: '近500名活跃志愿者来自各行各业，有教师、医生、企业家、工人、学生……他们放弃休息时间，投身公益一线。无论酷暑严寒，哪里有需要，哪里就有葵花籽的身影。他们用行动诠释着"但行好事，莫问前程"的精神，用微笑和汗水温暖着每一个受助者。'
  },
  zoo3: {
    tag: '快乐体验',
    title: '动物园一日游',
    image: 'images/real-zoo3.jpg',
    desc: '组织受助儿童走进动物园，在志愿者的陪伴下近距离观赏各种动物，感受大自然的奇妙与美好。孩子们脸上洋溢着灿烂的笑容，那份纯真的快乐是向日葵所有志愿者最珍贵的回报。一天的陪伴虽然短暂，但爱的种子已在孩子们心中生根发芽。'
  },
  zoo5: {
    tag: '一对一帮扶',
    title: '志愿者爱心陪伴',
    image: 'images/real-zoo5.jpg',
    desc: '一对一结对帮扶是向日葵的核心项目之一。志愿者与困难学生长期结对，定期走访慰问、辅导功课、关心身心健康。目前已结对资助近40名寒门学子，资助金额累计达50万元。用持续的陪伴和关爱，托举起孩子们的求学梦和未来。'
  }
};

function showActivityDetail(key) {
  const data = activityData[key];
  if (!data) return;

  const bodyEl = document.getElementById('activity-modal-body');
  bodyEl.innerHTML = `
    <div class="relative aspect-[16/9] overflow-hidden rounded-t-3xl">
      <img src="${data.image}" alt="${data.title}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6 md:p-8">
        <div class="text-white">
          <span class="inline-block px-3 py-1 bg-sun-red rounded-full text-sm font-medium mb-3">${data.tag}</span>
          <h3 class="text-2xl md:text-3xl font-bold">${data.title}</h3>
        </div>
      </div>
    </div>
    <div class="p-6 md:p-8">
      <p class="text-gray-700 leading-relaxed text-base md:text-lg">${data.desc}</p>
    </div>
  `;

  const modal = document.getElementById('activity-modal');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeActivityModal() {
  document.getElementById('activity-modal').classList.add('hidden');
  document.body.style.overflow = '';
}

// ===== 导航栏滚动效果 =====
const navbar = document.getElementById('navbar');
const logoImg = navbar.querySelector('img');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== 移动端菜单 =====
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

mobileMenuBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

// 点击菜单项后关闭移动端菜单
document.querySelectorAll('#mobile-menu a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
  });
});

// ===== 数字计数动画 =====
const counters = document.querySelectorAll('.counter');
const counterSpeed = 50; // 数字增长速度

const animateCounter = (counter) => {
  const target = +counter.getAttribute('data-target');
  let current = 0;
  const increment = Math.max(1, Math.ceil(target / 100));

  const update = () => {
    current += increment;
    if (current >= target) {
      counter.innerText = target + '+';
      return;
    }
    counter.innerText = current;
    setTimeout(update, counterSpeed / Math.max(1, current / target * 2));
  };
  update();
};

// ===== 滚动入场动画 =====
const observerOptions = {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
};

const animationObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // 数字计数
      if (entry.target.classList.contains('counter')) {
        animateCounter(entry.target);
      }
      // 入场动画
      if (entry.target.hasAttribute('data-aos')) {
        entry.target.classList.add('aos-animate');
      }
      animationObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

// 观察所有需要动画的元素
document.querySelectorAll('[data-aos], .counter').forEach(el => {
  animationObserver.observe(el);
});

// ===== 团队详情浮层 =====
// ESC 键关闭浮层
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeTeamModal();
    closeActivityModal();
  }
});

// ===== Toast 提示 =====
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-sun-red text-white px-6 py-3 rounded-full shadow-2xl font-medium';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'all 0.3s';
    toast.style.opacity = '0';
    toast.style.transform = 'translate(-50%, -20px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ===== 平滑滚动到锚点 =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;

    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      const offsetTop = target.offsetTop - 80;
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  });
});

// ===== 创始团队详情交互 =====
const teamData = {
  wangyuefang: {
    name: '王月芳',
    role: '创始人',
    initial: '王',
    color: 'from-sun-red to-sun-orange',
    badgeBg: 'bg-sun-red',
    desc: '河北向日葵爱心公益组织创始人，自2016年与一群志同道合的爱心人士共同创建组织以来，始终秉承"但行好事，莫问前程"的信念，带领志愿者们走在公益一线，用十年坚守书写了温暖与希望。'
  },
  luogang: {
    name: '罗 刚',
    role: '创始人',
    initial: '罗',
    color: 'from-red-500 to-red-700',
    badgeBg: 'bg-sun-red',
    desc: '河北向日葵爱心公益组织创始人，2016年与王月芳共同创立组织。作为组织者，征集18位爱心人士一对一结对资助近40名寒门学子，资助金额累计达50万元，并联合爱心企业为山区小学捐建爱心图书室，累计开展1000余场公益活动，曾获"鲜花送雷锋"荣誉。'
  },
  wangcuifang: {
    name: '王翠芳',
    role: '联合创始人',
    initial: '王',
    color: 'from-pink-500 to-rose-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，长期参与组织公益活动的策划与执行，致力于助老助学帮扶，用真诚与行动温暖每一位受助者。'
  },
  xiaofei: {
    name: '肖 飞',
    role: '联合创始人',
    initial: '肖',
    color: 'from-sun-orange to-orange-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，爱心企业家代表。一对一资助10余名困难学生，是组织内资助学生最多的爱心人士之一，用大爱托举寒门学子的求学梦。'
  },
  hanlijun: {
    name: '韩立军',
    role: '联合创始人',
    initial: '韩',
    color: 'from-sun-yellow to-yellow-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，多次带队开展全国助残日活动。2025年带领团队向正定特教学校捐赠教学用具，荣获"扶残助残先进集体"荣誉称号。'
  },
  sunfuting: {
    name: '孙福婷',
    role: '联合创始人',
    initial: '孙',
    color: 'from-purple-500 to-purple-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，积极参与组织各类公益活动，长期投身弱势群体帮扶，为组织的持续发展贡献力量。'
  },
  zhangyuejing: {
    name: '张月静',
    role: '联合创始人',
    initial: '张',
    color: 'from-teal-500 to-cyan-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，坚守公益初心，参与组织多项品牌公益活动，用实际行动诠释"一直善良，就会幸福"的向日葵精神。'
  },
  chengjiasheng: {
    name: '程家生',
    role: '联合创始人',
    initial: '程',
    color: 'from-indigo-500 to-blue-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，长期参与组织助学公益活动。在"圆山里孩子进城梦"活动中主动赞助景区门票，一对一资助名单爱心大使，用实际行动守护孩子们的成长。'
  },
  liangshuyi: {
    name: '梁叔义',
    role: '联合创始人',
    initial: '梁',
    color: 'from-emerald-500 to-green-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，参与组织多项品牌公益活动，坚守公益初心，用持续的行动诠释向日葵"一直善良，就会幸福"的精神理念。'
  },
  huangqiongjiao: {
    name: '黄琼娇',
    role: '联合创始人',
    initial: '黄',
    color: 'from-rose-500 to-pink-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，参与组织"温情重阳节 孝亲敬老饺子宴"等品牌助老活动，积极投身弱势群体帮扶，为组织持续发展贡献力量。'
  },
  buxiaomin: {
    name: '步小敏',
    role: '联合创始人',
    initial: '步',
    color: 'from-violet-500 to-purple-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，热心公益事业，积极参与组织各类帮扶活动，与团队一起用实际行动传递温暖与希望。'
  },
  hanchenyu: {
    name: '韩宸羽',
    role: '联合创始人',
    initial: '韩',
    color: 'from-fuchsia-500 to-pink-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，投身公益一线，关注助老、助残、助学等帮扶领域，与团队共同践行"心若向阳，必生温暖"的公益理念。'
  },
  maxing: {
    name: '马 荥',
    role: '联合创始人',
    initial: '马',
    color: 'from-sky-500 to-blue-600',
    badgeBg: 'bg-sun-orange',
    desc: '河北向日葵爱心公益组织联合创始人，曾获年度"优秀志愿者"荣誉，多年来活跃于助学走访、物资发放等公益活动一线，用细致与坚持守护每一份爱心。'
  }
};

function showTeamDetail(key) {
  const data = teamData[key];
  if (!data) return;

  // 更新头像选中状态
  document.querySelectorAll('.team-avatar').forEach(el => el.classList.remove('active'));
  const activeAvatar = document.querySelector(`.team-avatar[data-key="${key}"]`);
  if (activeAvatar) activeAvatar.classList.add('active');

  // 渲染详情到浮层
  const bodyEl = document.getElementById('team-modal-body');
  bodyEl.innerHTML = `
    <div class="w-28 h-28 md:w-36 md:h-36 bg-gradient-to-br ${data.color} rounded-full flex items-center justify-center text-white text-5xl md:text-6xl font-bold shadow-xl flex-shrink-0">
      ${data.initial}
    </div>
    <div class="text-center md:text-left">
      <div class="inline-block px-3 py-1 ${data.badgeBg} text-white rounded-full text-sm font-medium mb-3">${data.role}</div>
      <h3 class="text-3xl font-bold text-sun-dark mb-3">${data.name}</h3>
      <p class="text-gray-700 leading-relaxed">${data.desc}</p>
    </div>
  `;

  // 显示浮层
  const modal = document.getElementById('team-modal');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeTeamModal() {
  document.getElementById('team-modal').classList.add('hidden');
  document.body.style.overflow = '';
  document.querySelectorAll('.team-avatar').forEach(el => el.classList.remove('active'));
}

// ===== 公益足迹活动数据与详情浮层 =====
const footprintData = {
  zhishu: {
    title: '2026春季植树志愿行',
    date: '2026年3月15日',
    location: '石家庄周边',
    cover: 'images/activities/zhishu/2.jpg',
    images: [
      'images/activities/zhishu/1.jpg',
      'images/activities/zhishu/2.jpg',
      'images/activities/zhishu/3.jpg',
      'images/activities/zhishu/4.jpg'
    ],
    description: `
      <p class="mb-4"><strong>春回大地，万物复苏。</strong>2026年3月15日，河北向日葵爱心公益组织大小志愿者们齐聚石家庄周边植树基地，开展春季植树志愿行活动。</p>
      <p class="mb-4">活动现场，孩子们身穿红色志愿者马甲，在家长和大志愿者的带领下，挥锹铲土、扶苗浇水，亲手种下一棵棵希望之树。此次活动不仅让参与者体验了劳动的乐趣，更在孩子们心中播下了绿色环保与公益奉献的种子。</p>
      <p>"种下一棵树，收获一片绿。"向日葵希望通过植树活动，倡导更多人关注生态环境，用双手为美丽河北增添一抹新绿。</p>
    `
  },
  jiaoziyan: {
    title: '第三届周家庄孝亲敬老饺子宴',
    date: '2025年10月26日',
    location: '正定县周家庄村',
    cover: 'images/activities/jiaoziyan/1.jpg',
    images: [
      'images/activities/jiaoziyan/1.jpg',
      'images/activities/jiaoziyan/2.jpg',
      'images/activities/jiaoziyan/3.jpg',
      'images/activities/jiaoziyan/4.jpg'
    ],
    description: `
      <p class="mb-4"><strong>九九重阳节，浓浓敬老情。</strong>2025年10月26日，河北向日葵爱心公益联合正定县曲阳桥镇周家庄村民委员会，共同举办"九九重阳·情暖人间"第三届周家庄孝亲敬老饺子宴。</p>
      <p class="mb-4">活动现场，志愿者们与村中70岁以上老人围坐一起，和面、擀皮、调馅、包饺子，分工明确、配合默契。文艺表演环节中，歌曲、舞蹈、戏曲等节目轮番上演，为老人们献上了一场温馨的视听盛宴。</p>
      <p>正定百姓医院还为村民提供义诊服务，爱心理发、体检卡等贴心关怀让老人们连连点赞。一顿热腾腾的饺子，一份真挚的陪伴，向日葵用"一餐热饭"传递孝老爱亲的传统美德。</p>
    `
  },
  xingtang: {
    title: '帮扶行唐习德昭一家',
    date: '2026年',
    location: '行唐县',
    cover: 'images/activities/xingtang/1.jpg',
    images: [
      'images/activities/xingtang/1.jpg',
      'images/activities/xingtang/2.jpg',
      'images/activities/xingtang/3.jpg',
      'images/activities/xingtang/4.jpg'
    ],
    description: `
      <p class="mb-4"><strong>走进一户家，温暖一颗心。</strong>2026年，河北向日葵爱心公益志愿者来到行唐县，走访慰问习德昭一家困难群众。</p>
      <p class="mb-4">志愿者们不仅为困难家庭送去了米面油、蔬菜等生活物资，还围在一起包饺子、唠家常，详细了解他们的生活状况和实际困难，鼓励他们坚定信心、乐观生活。</p>
      <p>每一次走访，都是一次心与心的交流；每一份物资，都凝聚着社会各界的关爱。向日葵坚持精准帮扶，让温暖直达最需要帮助的家庭。</p>
    `
  },
  qingming: {
    title: '清明祭扫赵将军暨走访慰问困难群众',
    date: '2026年清明',
    location: '石家庄·赞皇',
    cover: 'images/activities/qingming/1.jpg',
    images: [
      'images/activities/qingming/1.jpg',
      'images/activities/qingming/2.jpg',
      'images/activities/qingming/3.jpg',
      'images/activities/qingming/4.jpg'
    ],
    description: `
      <p class="mb-4"><strong>缅怀将军，传承大爱。</strong>2026年清明时节，河北向日葵爱心公益组织志愿者前往祭扫"希望将军"赵渭忠，表达对这位希望工程爱心楷模的深切缅怀与崇高敬意。</p>
      <p class="mb-4">赵渭忠将军1993年退休后投身希望工程，20多年来全家累计捐款100多万元资助贫困学生，被亲切地称为"希望将军"。向日葵志愿者继承将军遗志，祭扫结束后走访慰问赞皇等地困难群众。</p>
      <p>一束鲜花寄哀思，一份关爱暖人心。向日葵以实际行动延续将军的公益精神，让希望之光照亮更多需要帮助的人。</p>
    `
  },
  lingshou: {
    title: '灵寿春季温暖助学行',
    date: '2026年4月25日',
    location: '灵寿县',
    cover: 'images/activities/lingshou/1.jpg',
    images: [
      'images/activities/lingshou/1.jpg',
      'images/activities/lingshou/2.jpg',
      'images/activities/lingshou/3.jpg',
      'images/activities/lingshou/4.jpg'
    ],
    description: `
      <p class="mb-4"><strong>温情送暖助学子，爱心启航圆梦想。</strong>2026年4月25日，河北向日葵爱心公益联合河北启航国际货运代理有限公司，共同前往灵寿县开展"春季温暖助学行"公益活动。</p>
      <p class="mb-4">活动当天，大小志愿者先后走访慰问当地7户困难家庭，为每户家庭送去米面油、烤鸭蛋、麻椒鸡等爱心物资，精准帮扶困难家庭的生活与学习刚需。</p>
      <p>志愿者董悦、刘斌等还为困难家庭送去了助学金。真挚的话语、贴心的关怀，让受助家庭倍感温暖，也鼓励孩子们勇敢面对生活、刻苦学习、乐观向上。</p>
    `
  },
  pingshan: {
    title: '平山困难学生走访',
    date: '2026年4月',
    location: '平山县',
    cover: 'images/activities/pingshan/2.jpg',
    images: [
      'images/activities/pingshan/1.jpg',
      'images/activities/pingshan/2.jpg',
      'images/activities/pingshan/3.jpg',
      'images/activities/pingshan/4.jpg'
    ],
    description: `
      <p class="mb-4"><strong>大爱润童心，助学向未来。</strong>2026年4月，河北向日葵爱心公益志愿者走进平山县，对困难学生家庭开展走访慰问爱心助学活动。</p>
      <p class="mb-4">志愿者们走进学生家中，与家长、学生亲切交流，细致了解家庭生活现状、实际困难以及孩子的学习、生活和心理情况，并送上慰问金和学习用品。</p>
      <p>一句句关怀话语温暖人心，一份份爱心资助点亮希望。受访家庭纷纷对向日葵的暖心帮扶表示感谢，孩子们也表示会心怀感恩、刻苦学习，不负关怀与期望。</p>
    `
  }
};

let currentFootprintKey = null;

function openActivityModal(key) {
  const data = footprintData[key];
  if (!data) return;
  currentFootprintKey = key;

  document.getElementById('footprint-modal-title').textContent = data.title;
  document.getElementById('footprint-modal-meta').textContent = `${data.date} · ${data.location}`;
  document.getElementById('footprint-modal-location').textContent = `📍 ${data.location}`;
  document.getElementById('footprint-modal-description').innerHTML = data.description;

  const imagesContainer = document.getElementById('footprint-modal-images');
  imagesContainer.innerHTML = data.images.map((src, index) => `
    <div class="footprint-image-slide">
      <img src="${src}" alt="${data.title} 照片${index + 1}" loading="lazy" />
    </div>
  `).join('');

  updateImageCounter();
  imagesContainer.scrollLeft = 0;

  document.getElementById('footprint-modal').classList.remove('hidden');
  document.body.classList.add('modal-open');
}

function closeFootprintModal() {
  document.getElementById('footprint-modal').classList.add('hidden');
  document.body.classList.remove('modal-open');
  currentFootprintKey = null;
}

function updateImageCounter() {
  const container = document.getElementById('footprint-modal-images');
  const slides = container.querySelectorAll('.footprint-image-slide');
  if (slides.length === 0) return;

  const slideWidth = container.clientWidth;
  const index = Math.round(container.scrollLeft / slideWidth) + 1;
  document.getElementById('footprint-image-counter').textContent = `${Math.min(index, slides.length)} / ${slides.length}`;
}

// 监听图片滑动，更新计数器
const footprintImagesContainer = document.getElementById('footprint-modal-images');
if (footprintImagesContainer) {
  footprintImagesContainer.addEventListener('scroll', updateImageCounter, { passive: true });
}

// ESC 键关闭浮层
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeFootprintModal();
    closeTeamModal();
    closeActivityModal();
  }
});
