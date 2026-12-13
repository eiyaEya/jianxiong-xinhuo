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
timeline.innerHTML = chapters.map(([year,name]) => `<button><strong>${year}</strong><span>${name}</span></button>`).join('');
function highlight(group, current) {
  [...group.children].forEach((button, index) => button.setAttribute('aria-pressed', String(index === current)));
}
function chapter(index) {
  highlight(timeline, index);
  const [,name,source,url] = chapters[index];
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
  ['2026年秋季',[
    ['optics','2026年12月12日','探寻光学奥秘，启迪科学思维','东南社区','孩子们对照图纸拼装光学实验支架','一束红光穿过清水，从侧面却很难看清光路。孩子们保持光源和观察位置不变，往水里滴入几滴牛奶。一条红色光带慢慢显现出来。','第一党支部与 615263 班团支部把“光的小秘密”带到东南社区新时代文明实践站。循着营救小鲸鱼的故事，孩子们在杯中看到了光的散射。牛奶里的微小颗粒把一部分光散射到眼睛里，雾天的车灯照出光束，也是相似的道理。','孩子们把四块透明板斜放在木架上。侧面看，手机里的动画仿佛悬在半空，俯身从上面看，画面又消失了。在自制的潜望镜里，光经过两次反射，让他们看见了桌沿上方的景物。','他们还前后移动简易照相机的两个纸筒，直到白纸屏上的倒像变得清晰。最后，大家轮流遮挡太阳能板，观察小风扇的转动有什么变化。'],
    ['ai','2026年12月4日','AI 绘童梦，科普进校园','南京市北京东路小学','AI 绘童梦，科普进校园活动现场','第一党支部联合 615260 团支部，面向 200 余位一年级学生开设三个集章关卡。','在“AI 妙笔生画”里，孩子们把想象说给电脑听；在“小小图像侦探”里，他们观察机器怎样识别图片；在“星伴叮东”里，他们近距离体验人机交互。'],
    ['heat','2026年11月21日','冷热藏奥秘，实验启童心','东南社区','冷热藏奥秘，实验启童心活动现场','第一党支部和 615265 团支部联合东南社区关工委，把一堂关于温度的科学课搬到社区活动室。','把气球套在瓶口，不用嘴吹，怎样让它鼓起来？孩子们把瓶子放入热水，又换成冷水，观察气球由大变小。他们还看见细管中的红色水柱随温度升降，想起了家里的液体温度计。'],
    ['magnet','2026年10月31日','探索磁力奥秘，点亮科学梦想','东南社区','探索磁力奥秘，点亮科学梦想活动现场','第一党支部和 615256 团支部联合东南社区关工委，带小朋友从认识磁铁开始，观察看不见的磁力。','磁铁能把哪些东西吸起来？在“磁铁找朋友”环节，孩子们先猜测，再一一测试身边的材料。随后，他们让回形针排成一列“小火车”，又把磁铁装到底盘上，亲手制作磁力小车。'],
    ['art','2026年10月11日','五彩童心，红韵同行','东南社区','五彩童心，红韵同行活动现场','第一党支部、第二党支部、健雄书院党支部与 615254、61525C 团支部在殷巷党群服务中心布置五个体验摊位，吸引百余名青少年及家长参与。','在“植物拓印”摊位，孩子们把叶片的纹理留在书签上。从一片叶子开始，志愿者带孩子们观察平时不易留意的细节。']
  ]],
  ['2026年春季',[
    ['','2026年6月6日','聆听声韵奇迹，探寻振动密码','东南社区','盐粒为什么会跳舞？','孩子们在圆盘上绷紧保鲜膜，撒上一层细盐。对着圆盘唱歌、说话，盐粒就跳了起来。把悬挂的乒乓球移近发声的音叉，小球也被弹开了。','第一党支部、61524D 团支部和“小小科学家”实践团队用十秒钟的闭眼聆听开启课堂。一场盐粒的“舞蹈”，让孩子们看见声音引起的振动。他们还用纸杯和棉线传悄悄话，用纸筒和漏斗做听诊器，听见自己的心跳。','最后，孩子们闭眼辨认铃声来自哪个方向。再捂住一只耳朵试一试，判断方向就难多了。志愿者借这个差别讲起了双耳效应。'],
    ['shadows','2026年5月16日','光影魔法工坊·手影奇遇记','','志愿者用盛有液体的杯子和试管演示光的折射','小狗、老鹰和兔子轮番出现在幕上。第一党支部和 615253、615254 团支部的志愿者从一段手影视频讲起，邀请孩子们比一比手势，观察光被手挡住时留下的轮廓。','最让人意外的是一支试管。把它放进盛有相应液体的杯子里，试管的轮廓竟变得难以分辨。孩子们又拿起手电筒和光学道具，亲手验证光沿直线传播的现象。'],
    ['space','2026年4月11日','两弹一星耀星河，航天筑梦向未来','泥塘社区','志愿者介绍中国航天事业中的科学家','人类的飞天梦想从何时开始？第一党支部的志愿者在江宁区东山街道泥塘社区讲起万户的故事，又沿着时间线，把“东方红一号”“神舟五号”“嫦娥一号”和“天宫二号”串在一起。','志愿者讲述了钱学森、孙家栋、钱骥等科学家的事迹，又用“太空快递员”的比喻向孩子们介绍长征系列运载火箭。课堂最后，大家动手制作小火箭模型，在掌声中看着作品升空。'],
    ['sound','2026年3月29日','声波探秘启童心','','志愿者与孩子们用小鼓体验振动与声音的关系','拍一拍手，摸一摸说话时的喉咙，再看吉他弦怎样颤动。在“声音魔法学院”里，第一党支部和 615253 团支部的志愿者请孩子们用眼睛和双手寻找声音的来源。','纸杯之间的棉线断开后，悄悄话还能像刚才那样传过去吗？孩子们对比了剪断棉线前后的效果，又用海绵、毛巾、棉花等材料比较吸声效果，合作把鞋盒改造成一间“静音小屋”。'],
    ['dna','2026年3月14日','寻找生命密码，解锁遗传奥秘','东南社区','志愿者结合图片向孩子们介绍 DNA','自己长得更像爸爸还是妈妈？第一党支部和 61525F 团支部的志愿者从家人之间的相似之处说起，借助图片和双螺旋模型，向孩子们介绍 DNA 怎样承载遗传信息。','在“密码精灵配对”游戏里，孩子们用彩色纸片认识碱基的配对关系，再用彩色小球和塑料杆拼出双螺旋模型。平面上的颜色组合，到了手里就有了立体的形状。']
  ]],
  ['2025年秋季',[
    ['water','2025年12月20日','揭秘水质净化，科普绿色未来','东南社区','孩子把水倒入自制的过滤装置','同一段江岸，不同时期的照片里，水色有什么变化？孩子们对照照片和水质示意图，找出河水变化的线索，再动手做一个能滤去杂质的小装置。','第一党支部、615250 团支部和“小小科学家”志愿服务团队从长江源头讲起，结合实地调研数据，和孩子们讨论生活垃圾怎样影响河水和水里的生物。','孩子们把纱布、活性炭、沙土和石子分层放好，制成简易过滤装置。实验结束后，他们又用透明瓶、塑料水草、塑料鱼和鹅卵石布置了各自的微型水景。'],
    ['hydraulics','2025年12月6日','液压挖掘机的奥秘','东南社区','孩子操纵亲手组装的挖掘机模型','手指轻轻一推，远处的机械臂为什么会抬起来？第一党支部、615247 团支部和“小小科学家”志愿服务队把微型挖掘机带进课堂，对照工程机械的实景图，演示伸缩臂和铲斗的动作。','孩子们把软管和针筒接到模型上，固定支架，再调试机械臂。推动针筒时，液体传递压力，模型的手臂随之抬起。大家轮流改变推力，看看铲斗会怎样开合。'],
    ['paper','2025年11月16日','一张纸的奇妙旅行','东南社区','孩子在志愿者帮助下用网框抄纸','同样的墨水，落在宣纸上很快洇开，落在牛皮纸上却几乎不动。第一党支部、615231 团支部和“小小科学家”实践团队带孩子们比较四种纸的吸水性，又把纸条两两拉扯，试试哪一种更结实。','看过蔡伦改进造纸术的故事，孩子们也当起了造纸匠。他们用纱网捞起纸浆，撒上干花和颜料，压榨、吸水，把一张张带着花瓣的再生纸捧在手里。'],
    ['astronomy','2025年10月25日','零距离接触宇宙的奥秘','泥塘社区','志愿者指导孩子通过天文望远镜观察远景','月亮离我们有多远？第一党支部、61524A 团支部和东南大学天文协会把“天文漫游”课堂带到东山街道泥塘社区。孩子们看到了天文协会拍摄的猎户座星云，也了解了天文望远镜的用途。','当天的条件不适合直接观测天体，大家便把镜头对准远处的景物，轮流体验。回到桌前，孩子们用超轻黏土做出心中的宇宙，有人排出了八大行星，有人捏出了黑洞和外星人。'],
    ['electricity','2025年10月25日','一起探索电学世界','东南社区','孩子们在桌上连接电池、开关和小灯泡','接好电池、导线、开关和小灯泡，合上开关，灯亮了。第一党支部、61524F 团支部与“小小科学家”实践团队带孩子们搭好第一个电路，又拿出了一台小小的风力发电机。','这一次，孩子们对着扇叶吹气，比较哪一组的小灯泡更亮。从桌上的模型到真正的风力发电机，志愿者又讲起了风电怎样通过输电线路和变电站送到家里。'],
    ['circuit','2025年10月12日','闪闪红星·纸电路科普工坊','东南社区','孩子在贺卡上设计彩色图案和纸电路','一张贺卡怎样才能发光？第一党支部、615243 团支部和“小小科学家”实践团队带孩子们辨别导体和绝缘体，再用铜箔胶带在纸上铺出电路，让画里的红星和火箭亮起来。','有的灯没有亮。孩子们沿着线路一点点排查，发现发光二极管的两条引脚接错了位置。重新接好，再按下开关，贺卡终于亮了起来。'],
    ['tension','2025年9月20日','探究水的张力','东南社区','志愿者陪孩子们观察水杯里的水面','杯子已经满了，还能再加几滴水吗？第一党支部、61524D 团支部和“小小科学家”实践团队带孩子们俯身看杯沿。水面渐渐鼓了起来，超过了杯口，却没有立刻溢出。','孩子们又用镊子把回形针一枚枚轻放在水面上。另一次演示中，水面撒上胡椒粉，洗洁精一滴下去，胡椒粉就迅速向四周散开。透过这些变化，大家看到了水的表面张力在起作用。']
  ]]
];
const terms = select('#terms');
const cases = select('#cases');
terms.innerHTML = events.map(([term,items]) => `<button aria-controls="cases">${term}<small>${items.length} 场</small></button>`).join('');
function showTerm(index) {
  highlight(terms, index);
  const items = events[index][1];
  cases.replaceChildren();
  items.forEach(([image,date,title,place,caption,intro,...story],i) => {
    const lead = i === 0 && items.length % 2 === 1;
    const button = document.createElement('button');
    const photo = image ? `<img src="assets/${image}.webp" alt="${caption}">` : '';
    const meta = place ? `${date}　${place}` : date;
    button.setAttribute('aria-haspopup','dialog');
    if (lead) button.className = 'lead';
    button.innerHTML = `${photo || `<span class="question">${caption}</span>`}
      <span class="summary"><small>${meta}</small><strong>${title}</strong>
      ${lead ? `<span class="excerpt">${intro}</span><span class="text-link">阅读实录</span>` : ''}</span>`;
    button.onclick = () => openPanel(title,`<p class="note">${meta}</p>${photo}<p>${intro}</p>${story.map(text => `<p>${text}</p>`).join('')}`);
    cases.append(button);
  });
}
[...terms.children].forEach((button,index) => button.onclick = () => showTerm(index));
showTerm(0);
const lessons = [
  ['植物拓印 · 叶脉里的纹路','收集落叶、白纸和彩铅。把叶片垫在纸下，用笔侧轻轻涂擦。将同一片叶子翻面再试，哪一面的叶脉更清晰？'],
  ['磁力 · 看不见的推与拉','准备两根大号条形磁铁，让学生先猜测两端靠近会怎样。只调转一根磁铁，再试一次。用图画记录吸引和排斥的组合。'],
  ['冷热 · 瓶子会吹气球吗','把气球套紧在空瓶口。请老师把瓶子先后放入温水和凉水中，让孩子观察气球的大小变化。试着解释：瓶子里原来有什么？温度变化时它的体积怎样变化？'],
  ['人工智能 · 小小图像侦探','选用不含人脸的物品图片，先展示全图，再遮住局部，比较同学和识别工具的答案。一起找出哪些特征影响了判断。'],
  ['光的探索 · 让光拐个弯','在老师指导下，用纸盒和两片安全镜制作潜望镜。让两面镜子平行倾斜放置，试着看到挡板另一侧的物品，再画出光行进的路线。']
];
select('#lessons').innerHTML = lessons.map(([title,body]) => `<details name="lesson"><summary>${title}</summary><p>${body}</p></details>`).join('');

const questionBank = [
  ['吴健雄在国立中央大学由数学系转入了哪个系？',['化学系','物理系','生物系'],1,'她师从施士元教授，于 1934 年毕业。'],
  ['1956 年的关键实验选用了哪种同位素？',['钴-60','碳-14','氢-2'],0,'团队在极低温下研究钴-60 的 β 衰变。'],
  ['钴-60 实验中，更多电子朝哪个方向发射？',['沿核自旋方向','两个方向一样多','与核自旋相反的方向'],2,'两个方向发射的电子数不对称，表明弱相互作用中宇称不守恒。'],
  ['吴健雄什么时候成为美国物理学会首位女性会长？',['1956 年','1975 年','1992 年'],1,'她在 1975 年担任会长，并于 1978 年获首届沃尔夫物理学奖。'],
  ['一次测试支持了你的猜想，怎样才能更有把握？',['排查误差，改变条件交叉验证','只记录吻合的数据','跳过其他对照实验'],0,'主动寻找可能推翻假设的证据，也是求真的一部分。'],
  ['吴健雄出生在江苏的哪座小镇？',['昆山周庄镇','苏州同里镇','太仓浏河镇'],2,'1912 年 5 月 31 日，吴健雄出生在江苏太仓浏河镇。'],
  ['吴健雄的父亲吴仲裔为当地女孩创办了哪所学校？',['金陵女校','明德女校','贝满女校'],1,'吴健雄在父亲创办的明德女校读完了小学。'],
  ['吴健雄哪一年从国立中央大学毕业？',['1934 年','1936 年','1940 年'],0,'她于 1934 年本科毕业，两年后赴美深造，1940 年获得博士学位。'],
  ['1936 年，吴健雄赴美后在哪所大学深造？',['普林斯顿大学','哥伦比亚大学','加利福尼亚大学伯克利分校'],2,'她在伯克利研究核物理，并在那里取得物理学博士学位。'],
  ['第二章中，1939 年在伯克利与吴健雄合影的是谁？',['玛丽·居里','艾芙·居里','伊雷娜·约里奥-居里'],1,'居里博物馆的档案记载，吴健雄与居里夫人的女儿艾芙于 1939 年 3 月在伯克利合影。'],
  ['1950 年，吴健雄与学生沙克诺夫合作研究了什么？',['一对光子的偏振关联','钴-60 的衰变方向','磁铁两极的相互作用'],0,'他们通过比较两个光子的散射方向，研究光子之间的偏振关联。'],
  ['1956 年，哪两位物理学家提出应检验弱相互作用中的宇称守恒？',['吴健雄和安布勒','吴健雄和沙克诺夫','李政道和杨振宁'],2,'李政道和杨振宁指出，当时缺少直接的实验检验。吴健雄与合作者随后开展了钴-60 实验。'],
  ['为什么要把钴-60 样品冷却到接近绝对零度？',['让电子停止运动','减弱热运动的干扰，便于核自旋定向','让原子核停止衰变'],1,'在极低温和磁场的共同作用下，更多原子核的自旋能指向同一方向。'],
  ['安布勒的笔记中，第二次测量怎样改变了核自旋的取向？',['反转磁场方向','把探测器移到另一侧','更换放射性同位素'],0,'实验人员保持探测器的位置不变，重新冷却样品并反转磁场。'],
  ['在两次磁场方向相反的测量中，样品逐渐回温，电子计数率有什么变化？',['都逐渐升高','都逐渐降低','一次下降，一次上升'],2,'随着核自旋取向逐渐变得杂乱，两次测量的计数率从不同方向趋向同一水平。'],
  ['钴-60 实验从取得突破到发表论文，先后顺序是哪一项？',['观察到不对称、公布结果、发表论文','发表论文、观察到不对称、公布结果','公布结果、发表论文、观察到不对称'],0,'1956 年 12 月取得突破，1957 年 1 月公布结果，2 月在《物理评论》发表论文。'],
  ['第四章中，吴健雄在 1958 年获得了哪所大学的荣誉博士学位？',['哥伦比亚大学','普林斯顿大学','国立中央大学'],1,'1958 年，她获普林斯顿大学荣誉博士学位，同年当选美国国家科学院院士。'],
  ['吴健雄领取美国国家科学奖章的照片拍于 1976 年，奖章属于哪个年度？',['1976 年度','1978 年度','1975 年度'],2,'她获授的是 1975 年度奖章，颁奖典礼于 1976 年 10 月 18 日举行。'],
  ['1992 年，东南大学将吴健雄当年读书的科学馆更名为什么？',['健雄书院','健雄院','吴健雄纪念馆'],1,'在东南大学九十周年校庆之际，当年的科学馆有了新名字“健雄院”。'],
  ['吴健雄和袁家骝夫妇设立科学讲座基金，希望支持哪件事？',['邀请物理学家来校讲学','建设吴健雄纪念馆','为家乡小学购置图书'],0,'夫妇二人希望母校师生有机会与优秀的物理学家交流，还另行设奖鼓励青年教师。']
];
function startQuiz() {
  const pool = [...questionBank];
  const quiz = [];
  while (quiz.length < 5) {
    const index = Math.floor(Math.random() * pool.length);
    quiz.push(pool.splice(index, 1)[0]);
  }
  ask(quiz, 0, 0);
}
function ask(quiz, index, score) {
  if (index === quiz.length) {
    openPanel('答题完成',`<p>共 ${quiz.length} 题，答对 ${score} 题。</p><button class="btn primary">再答一次</button>`,'quiz');
    content.querySelector('button').onclick = startQuiz;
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
    next.onclick = () => ask(quiz,index+1,score+Number(success));
    next.focus();
  });
}
select('#quiz').onclick = startQuiz;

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
