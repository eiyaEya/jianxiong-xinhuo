const select = selector => document.querySelector(selector);
const topbar = select('#topbar');
const nav = select('#nav');
const menu = select('#menu');
const links = [...nav.querySelectorAll('a')];
const rooms = links.map(link => select(link.hash));
const panel = select('#panel');
const content = select('#panel-content');

const edition = editions[homeEdition];
select('.years span').textContent = edition.label;
select('.years em').textContent = edition.period;
select('.dedication').textContent = edition.description;
select('#featured').href = edition.target;
select('#featured span').textContent = edition.action;

function openPanel(title, body, type = '') {
  panel.className = type;
  content.innerHTML = `<h2 id="panel-title" tabindex="-1">${title}</h2>${body}`;
  if (!panel.open) panel.showModal();
  select('#panel-title').focus({preventScroll:true});
  panel.scrollTop = 0;
}
select('.close').onclick = () => panel.close();
panel.onclick = event => {
  if (event.target === panel) {
    const box = panel.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) panel.close();
  }
};
select('#read-preface').onclick = () => openPanel('展览前言', foreword.map(text => `<p>${text}</p>`).join('') + '<p class="signature">吴健雄学院第一党支部<br>二〇二六年十二月</p>');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#cross' : '#hamburger');
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
});
function navigate() {
  topbar.classList.toggle('solid', scrollY > 35);
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = bottom ? rooms.length - 1 : rooms.findLastIndex(room => room.getBoundingClientRect().top < innerHeight * .4);
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', navigate, {passive:true});
navigate();
const replay = select('#replay');
let timer;
function endFilm() {
  clearTimeout(timer);
  document.body.classList.remove('cinema');
  replay.focus({preventScroll:true});
}
select('#skip').onclick = endFilm;
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nav.classList.contains('open')) toggleMenu(false);
  if (document.body.classList.contains('cinema')) endFilm();
});
replay.onclick = () => {
  scrollTo({top:0, behavior:'instant'});
  document.body.classList.remove('opening');
  document.body.classList.add('cinema');
  select('#skip').focus({preventScroll:true});
  timer = setTimeout(endFilm, 8600);
};
if (!location.hash || location.hash === '#home') {
  document.body.classList.add('opening');
  setTimeout(() => document.body.classList.remove('opening'), 1600);
}
const full = select('#full');
full.hidden = !document.fullscreenEnabled;
full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.onfullscreenchange = () => {
  const active = Boolean(document.fullscreenElement);
  full.title = active ? '退出全屏' : '全屏观展';
  full.setAttribute('aria-label', full.title);
  full.querySelector('use').setAttribute('href', active ? '#less' : '#expand');
};

const timeline = select('.timeline');
timeline.innerHTML = chapters.map(([year,,event]) => `<button><strong>${year}</strong><span>${event}</span></button>`).join('');
function highlight(group, current) {
  [...group.children].forEach((button, index) => button.setAttribute('aria-pressed', String(index === current)));
}
function chapter(index) {
  highlight(timeline, index);
  const [,name,,source,url] = chapters[index];
  select('.chapter-title span').textContent = '第' + '一二三四五'[index] + '章';
  select('.chapter-title h3').textContent = name;
  select('#source').textContent = source;
  select('#source').href = url;
  const next = select('#next-chapter');
  next.href = index < chapters.length-1 ? '#chapter-' + (index+2) : '#science';
  next.textContent = index < chapters.length-1 ? '下一章' : '读懂实验';
  const start = index * 2;
  select('#original').onclick = () => openPanel(name, histories.slice(start,start+2).map(text => `<p>${text}</p>`).join(''));
  select('.exposure').innerHTML = photos.slice(start, start+2).map(([file,caption,title,story]) => `
    <article><figure><button class="photo" aria-label="放大查看：${caption}"><img src="assets/${file}.webp" alt="${caption}" loading="lazy"><svg><use href="#zoom"/></svg></button>
    <figcaption>${caption}</figcaption></figure><h4>${title}</h4><p>${story}</p></article>`).join('');
  document.querySelectorAll('.photo').forEach((button, side) => {
    const [file,caption] = photos[start+side];
    button.onclick = () => openPanel(caption, `<img src="assets/${file}.webp" alt="${caption}">`, 'preview');
  });
}
[...timeline.children].forEach((button, index) => button.onclick = () => {
  chapter(index);
  history.replaceState(null, '', `#chapter-${index+1}`);
});
chapter(0);

const values = [
  ['爱国','重回金陵讲学、为家乡兴学，吴健雄把对故土的牵挂落在一代代青年人的成长上。'],
  ['创新','当弱相互作用的对称性受到质疑，她把抽象的理论问题变成可以计数的实验。'],
  ['求实','改变核自旋的方向，再看电子计数是否随之改变。经得起反复检验的差异才是证据。'],
  ['奉献','从一个误差追到下一个误差，她把几十年的心力倾注在实验物理的细节里。'],
  ['协同','哥伦比亚大学的核物理研究与美国国家标准局的低温技术相遇，才有了这场关键实验。'],
  ['育人','从与学生沙克诺夫合作研究光子，到回母校设奖助学，她把探索的机会留给后来者。']
];
const spirit = select('#spirit');
spirit.innerHTML = values.map(([label]) => `<button>${label}</button>`).join('');
[...spirit.children].forEach((button, index) => button.onclick = () => {
  highlight(spirit,index);
  select('#meaning').textContent = values[index][1];
});
spirit.children[2].click();

const authors = select('#authors');
const essayLink = name => '#voice-' + encodeURIComponent(name);
function readEssay(index) {
  const {name, subject, title, quote, body, question} = letters[index];
  highlight(authors, index);
  select('#reading small').textContent = `${subject} · ${name}`;
  select('#position').textContent = `${index + 1} / ${letters.length}`;
  select('#reading h3').textContent = title;
  select('#reading blockquote').textContent = quote;
  select('#reading p').textContent = body;
  select('#reading aside span').textContent = question;
  const previous = select('#previous-essay');
  const next = select('#next-essay');
  previous.hidden = index === 0;
  next.hidden = index === letters.length-1;
  if (!previous.hidden) previous.href = essayLink(letters[index-1].name);
  if (!next.hidden) next.href = essayLink(letters[index+1].name);
}
document.querySelectorAll('.essay-count').forEach(count => count.textContent = letters.length);
letters.forEach(({name, subject}, index) => {
  const button = document.createElement('button');
  button.innerHTML = '<strong></strong><span></span>';
  button.querySelector('strong').textContent = name;
  button.querySelector('span').textContent = subject;
  button.onclick = () => {
    readEssay(index);
    history.replaceState(null, '', essayLink(name));
    if (matchMedia('(max-width:920px)').matches || select('#reading').getBoundingClientRect().top < topbar.offsetHeight) {
      select('#reading').scrollIntoView();
    }
  };
  authors.append(button);
});
readEssay(0);

function visitEntry() {
  const match = location.hash.match(/^#chapter-([1-5])$/);
  if (match) {
    chapter(Number(match[1])-1);
    select('#history').scrollIntoView({behavior:'instant'});
  } else if (location.hash.startsWith('#voice-')) {
    const index = letters.findIndex(({name}) => essayLink(name) === location.hash);
    if (index < 0) return;
    readEssay(index);
    select('#reading').scrollIntoView({behavior:'instant'});
  }
}
window.addEventListener('hashchange', visitEntry);
window.addEventListener('load', visitEntry);

const events = [
  ['art','2026年10月11日','五彩童心，红韵同行','东南社区','第一党支部、第二党支部、健雄书院党支部与 615254、61525C 团支部在殷巷党群服务中心布置五个体验摊位，吸引百余名青少年及家长参与。','在“植物拓印”摊位，孩子们把叶片的纹理留在书签上。从一片叶子开始，志愿者带孩子们观察平时不易留意的细节。'],
  ['magnet','2026年10月31日','探索磁力奥秘，点亮科学梦想','东南社区','第一党支部和 615256 团支部联合东南社区关工委，带小朋友从认识磁铁开始，观察看不见的磁力。','磁铁能把哪些东西吸起来？在“磁铁找朋友”环节，孩子们先猜测，再一一测试身边的材料。随后，他们让回形针排成一列“小火车”，又把磁铁装到底盘上，亲手制作磁力小车。'],
  ['heat','2026年11月21日','冷热藏奥秘，实验启童心','东南社区','第一党支部和 615265 团支部联合东南社区关工委，把一堂关于温度的科学课搬到社区活动室。','把气球套在瓶口，不用嘴吹，怎样让它鼓起来？孩子们把瓶子放入热水，又换成冷水，观察气球由大变小。他们还看见细管中的红色水柱随温度升降，想起了家里的液体温度计。'],
  ['ai','2026年12月4日','AI 绘童梦，科普进校园','南京市北京东路小学','第一党支部联合 615260 团支部，面向 200 余位一年级学生开设三个集章关卡。','在“AI 妙笔生画”里，孩子们把想象说给电脑听；在“小小图像侦探”里，他们观察机器怎样识别图片；在“星伴叮东”里，他们近距离体验人机交互。']
];
const cases = select('#cases');
cases.innerHTML = events.map(([image,date,title,place]) => `<button><img src="assets/${image}.webp" alt="${title}活动现场"><span>${date}　${place}</span><strong>${title}</strong></button>`).join('');
[...cases.children].forEach((button,index) => button.onclick = () => {
  const [image,date,title,place,intro,story] = events[index];
  openPanel(title,`<p class="note">${date}　${place}</p><img src="assets/${image}.webp" alt="活动现场"><p>${intro}</p><p>${story}</p>`);
});
const lessons = [
  ['植物拓印 · 叶脉里的纹路','收集落叶、白纸和彩铅。把叶片垫在纸下，用笔侧轻轻涂擦。将同一片叶子翻面再试，哪一面的叶脉更清晰？'],
  ['磁力 · 看不见的推与拉','准备两根大号条形磁铁，让学生先猜测两端靠近会怎样。只调转一根磁铁，再试一次。用图画记录吸引和排斥的组合。'],
  ['冷热 · 瓶子会吹气球吗','把气球套紧在空瓶口。请老师把瓶子先后放入温水和凉水中，让孩子观察气球的大小变化。试着解释：瓶子里原来有什么？温度变化时它的体积怎样变化？'],
  ['人工智能 · 小小图像侦探','选用不含人脸的物品图片，先展示全图，再遮住局部，比较同学和识别工具的答案。一起找出哪些特征影响了判断。'],
  ['光的探索 · 让光拐个弯','在老师指导下，用纸盒和两片安全镜制作潜望镜。让两面镜子平行倾斜放置，试着看到挡板另一侧的物品，再画出光行进的路线。']
];
select('#lessons').innerHTML = lessons.map(([title,body]) => `<details name="lesson"><summary>${title}</summary><p>${body}</p></details>`).join('');

const quiz = [
  ['吴健雄在国立中央大学由数学系转入了哪个系？',['化学系','物理系','生物系'],1,'她师从施士元教授，于 1934 年毕业。'],
  ['1956 年的关键实验选用了哪种同位素？',['钴-60','碳-14','氢-2'],0,'团队在极低温下研究钴-60 的 β 衰变。'],
  ['钴-60 实验中，更多电子朝哪个方向发射？',['沿核自旋方向','两个方向一样多','与核自旋相反的方向'],2,'两个方向发射的电子数不对称，表明弱相互作用中宇称不守恒。'],
  ['吴健雄什么时候成为美国物理学会首位女性会长？',['1956 年','1975 年','1992 年'],1,'她在 1975 年担任会长，并于 1978 年获首届沃尔夫物理学奖。'],
  ['一次测试支持了你的猜想，怎样才能更有把握？',['排查误差，改变条件交叉验证','只记录吻合的数据','跳过其他对照实验'],0,'主动寻找可能推翻假设的证据，也是求真的一部分。']
];
function ask(index, score) {
  if (index === quiz.length) {
    openPanel('答题完成',`<p>共 ${quiz.length} 题，答对 ${score} 题。</p><button class="btn primary">再答一次</button>`,'quiz');
    content.querySelector('button').onclick = () => ask(0,0);
    return;
  }
  const [question,options,correct,explanation] = quiz[index];
  openPanel(`健雄知识问答 · ${index+1} / ${quiz.length}`,`<h3>${question}</h3><div class="choices">${options.map(option => `<button>${option}</button>`).join('')}</div><div id="feedback" aria-live="polite"></div>`, 'quiz');
  const buttons = content.querySelectorAll('button');
  buttons.forEach((button,choice) => button.onclick = () => {
    buttons.forEach(item => item.disabled = true);
    buttons[correct].classList.add('correct');
    const success = choice === correct;
    if (!success) button.classList.add('wrong');
    select('#feedback').innerHTML = `<p>${success ? '回答正确！' : '正确答案：'+options[correct]+'。'}${explanation}</p><button class="btn primary">${index+1 === quiz.length ? '查看结果' : '下一题'}</button>`;
    const next = select('#feedback button');
    next.onclick = () => ask(index+1,score+Number(success));
    next.focus();
  });
}
select('#quiz').onclick = () => ask(0,0);

const entries = [
  ['平台首页',''],['展板 1 · 展览前言','#preface'],
  ...chapters.map(([,name],index) => [`展板 ${index+2} · ${name}`,`#chapter-${index+1}`]),
  ['科学探索','#science'],['青年共读','#voices'],['科普实践','#practice'],['学习资源','#learn']
];
function localOnly(url) {
  return !['http:','https:'].includes(url.protocol) || ['localhost','0.0.0.0','[::1]','127.0.0.1'].includes(url.hostname);
}
let address = localOnly(location) ? '' : location.origin + location.pathname;
function share() {
  const targets = entries.slice();
  let current = select('#nav [aria-current]').hash;
  if (current === '#preface' && select('#history').getBoundingClientRect().top < innerHeight * .4) {
    current = '#chapter-' + (1 + [...timeline.children].findIndex(button => button.ariaPressed === 'true'));
  }
  if (current === '#voices') {
    const name = select('#authors [aria-pressed=true] strong').textContent;
    targets.push([`共读 · ${name}`,essayLink(name)]);
    if (select('#reading').getBoundingClientRect().top < innerHeight * .4) current = essayLink(name);
  }
  openPanel('扫码分享',`<label>分享内容<select id="destination">${targets.map(([label,hash]) => `<option ${hash === current ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <div id="code"><canvas aria-label="分享二维码"></canvas><p></p><a class="text-link" download>保存二维码</a></div>
    <p id="hint" class="note" role="status"></p>
    <details ${address ? '' : 'open'}><summary>设置平台网址</summary><label>平台首页地址<input type="url" placeholder="https://" maxlength="680"></label></details>`,'sharing');
  const field = content.querySelector('input');
  const destination = select('#destination');
  field.value = address;
  function generate() {
    const code = select('#code');
    const hint = select('#hint');
    code.hidden = true;
    if (!field.value) {
      hint.textContent = '本地文件不能直接扫码。请双击展馆目录中的「启动手机观展.cmd」，扫描窗口内的二维码；也可填入现场预览或部署后的首页网址。';
      return;
    }
    let base;
    try { base = new URL(field.value); } catch { base = null; }
    if (!base || localOnly(base) || base.username || base.password || base.href.length > 750) {
      hint.textContent = '请输入手机可以访问的 HTTP 或 HTTPS 平台地址。';
      return;
    }
    base.hash = '';
    address = base.href;
    const [label,hash] = targets[destination.selectedIndex];
    const target = address + hash;
    const matrix = qrcode(0,'M');
    matrix.addData(target);
    matrix.make();
    const canvas = code.querySelector('canvas');
    const context = canvas.getContext('2d');
    const count = matrix.getModuleCount();
    const unit = Math.ceil(1000 / (count + 8));
    canvas.width = canvas.height = unit * (count + 8);
    context.fillStyle = '#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.fillStyle = '#321012';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (matrix.isDark(row,col)) context.fillRect((col+4)*unit,(row+4)*unit,unit,unit);
      }
    }
    code.querySelector('p').textContent = target;
    const download = code.querySelector('a');
    download.href = canvas.toDataURL();
    download.download = `健雄薪火-${label}.png`;
    code.hidden = false;
    hint.textContent = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(base.hostname) ? '现场预览码 · 手机需连接同一局域网。请保持服务窗口开启，正式印刷前请换为部署地址。' : '手机扫码打开所选内容。展板印刷前，请先用手机实测网址。';
  }
  destination.onchange = generate;
  field.oninput = generate;
  generate();
}
document.querySelectorAll('.share').forEach(button => button.onclick = share);
