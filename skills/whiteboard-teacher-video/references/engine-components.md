# Engine API 全量清单（frametell，复核版）

> 复核范围：`packages/engine/runtime/**` 原语 + `packages/engine/lib/**` 28 个内置组件文件。
> 全部组件挂在 Builder 原型上，页面里用 `P.xxx(...)` 调用。
> 时间纪律：`at`/`dur`/`cps` 锚到 `P.c(i)`；数值/进度可传函数 `(lt)=>`。
> 颜色纪律：只用语义名（ink/soft/muted/faint/red/orange/green/blue/purple/yellow + 对应 F 浅填充），不写 hex。

## 〇、加载机制（容易踩坑）

- `boot.js` 只自动加载 `runtime/*.js`；**`lib/*.js` 不会自动挂载**，必须在项目 `script.js` 的 `META.extras` 里逐条登记，形如 `'engine/lib/coin.js'`。`engine/` 前缀由 boot 映射到 `KIT + lib/`。
- 一个 lib 组件只在对应文件被登记后才可用；没登记时 `P.coin` 之类是未定义，会静默画不出。
- 校验：改完跑 `ftcheck.py --only pNN`，看 0 错误 / 0 提醒、无 NaN，再 Read 预览图核对。

---

## A. Runtime 基础 API（runtime/）

### A1. 时间与状态（core.js）
| 方法 | 作用 |
|---|---|
| `P.c(i, dt=0)` | cue i 的开始时刻（相对本页起点）；最常用锚点 |
| `P.cw(i, word, dt=0, nth=0)` | cue i 中某个词出现的时刻（字级同步用） |
| `P.ce(i, dt=0)` | cue i 的结束时刻 |
| `P.endT` | 本页结束时刻 |
| `P.seed()` | 取一个递增随机种子（替代 Math.random） |
| `P.act(a)` / `P.tick(fn)` | 注册动作 / 每帧回调 |
| `P.rng(seed)` | 确定性伪随机函数 `()=>0..1`，全片随机只能走这里 |

### A2. 分层与绘制（core.js / live.js）
| 方法 | 作用 |
|---|---|
| `P.layer(opts)` | 新建一层；返回该层 Builder（3D/堆叠/整层掉落时用） |
| `P.draw(items, o)` | 底层绘制入口，一般不直接调 |
| `P.handle(a, el)` | 给图元挂动作（显隐/then 链） |
| `P.ro(o, extra)` | 合并渲染选项 |
| `P.shapeOf(d, o)` | 把路径串转成图元 |
| `P.follow(fn, o)` | 文字/标签每帧跟随 `fn(lt)` 返回的位置 |
| `P.liveRough(fn, o)` | 每帧重画的粗糙图元（回调里 R 只有 box/circle/line/path） |
| `P.canvas(x,y,w,h,draw)` | 一块自由画布 |
| `P.tex(src, o)` | 贴图 |
| `P.move(L, fn, origin)` | 整层按函数移动 |
| `P.pathAt(d)` | 沿路径取点 |

### A3. 几何原语（core.js）
| 方法 | 作用 |
|---|---|
| `P.box(x,y,w,h,o)` | 圆角矩形（最常用容器/卡片） |
| `P.texture(d, o)` | 填充纹理（盒面排线） |
| `P.rect(x,y,w,h,o)` | 直角矩形 |
| `P.circle(cx,cy,d,o)` | 圆 |
| `P.ellipse(cx,cy,w,h,o)` | 椭圆 |
| `P.line(x1,y1,x2,y2,o)` | 直线 |
| `P.path(d, o)` | 自定义路径 |
| `P.curve(pts, o)` | 平滑曲线 |
| `P.polygon(pts, o)` | 闭合多边形，顶点 `[[x,y],…]` |
| `P.linearPath(pts, o)` | 开放折线，不过渡平滑 |
| `P.arc(cx,cy,w,h,start,end,closed,o)` | 弧/扇形（弧度；`closed=true` 填扇形） |
| `P.arrow(x1,y1,x2,y2,o)` | 带箭头线段（`o.bend` 弯度、`o.head` 箭头大小、`o.dashed`） |
| `P.dashify(hnd)` | 把已画线条改成虚线 |
| `P.ring(cx,cy,w,h,o)` | 双线圆环 |
| `P.underline(x,y,w,o)` | 波浪下划线 |
| `P.mark(x,y,w,h,o)` | 圈注/高亮块 |
| `P.check(x,y,sz=40,o)` | 绿色对勾（第三参是尺寸数字） |
| `P.cross(x,y,sz=36,o)` | 红色叉号 |
| `P.show(el, o)` | 显隐控制 |

### A4. 文字（text.js）
| 方法 | 作用 |
|---|---|
| `P.text(str, o)` | 普通文字；居中必须 `w + align:'c'`；`size`/`weight`/`color`/`cps`/`mode` |
| `P.title(str, o)` | 页面主标题（HUD 带） |
| `P.code(lines, o)` | 等宽代码块 |
| `P.span(hnd, i0=0, i1=null, pad=0)` | 取文字句柄的区间片段 |
| `P.markSpan(hnd, i0, i1, o)` | 片段高亮 |
| `P.ringSpan(hnd, i0, i1, o)` | 片段圈注 |
| `P.underSpan(hnd, i0, i1, o)` | 片段下划线 |

### A5. 相机 / 运镜（core.js）
| 方法 | 作用 |
|---|---|
| `P.cam(keys)` | 登记相机动画关键帧 |
| `P.push(at,x,y,s=1.25)` | 推近 |
| `P.pan(at,x,y,s)` | 平移/缩放 |
| `P.slam(at,x,y,s=1.2)` | 猛砸入场 |
| `P.shake(at,amp=10,dur=0.25)` | 震动 |
| `P.back(at,dur=0.5)` | 回到全景 |
| `P.tilt(at,x,y,o)` | 3D 倾斜 |
| `P.level(at,dur=0.7)` | 扶正 |
| `P.deal(n,t0,span,k=0.72)` | 错开入场时刻序列 |
| `P.spot(at,x,y,r,o)` | 聚光 |

### A6. 控件 / 小部件（widgets.js / live.js / tokens.js / three.js / shell3d.js）
| 方法 | 作用 |
|---|---|
| `P.bubble(x,y,w,str,o)` | 对话气泡 |
| `P.chip(x,y,w,label,o)` | 圆角标签胶囊 |
| `P.keycap(x,y,label,o)` | 键帽 |
| `P.card(x,y,w,h,o)` | 卡片容器 |
| `P.live(x,y,fn,o)` | 实时刷新的读数文字 |
| `P.pulse(el,t,amp=0.08)` | 图元呼吸脉动 |
| `P.stamp(x,y,str,o)` | 盖章文字 |
| `P.logo(name,cx,cy,size,o)` | 已登记品牌 logo（需先跑 `tools/logos.mjs` 并登记 extras/logos.js） |
| `P.bars(items,value,o)` | 条形数据 |
| `P.slider(x,y,w,min,max,value,o)` | 滑杆 |
| `P.tokens(list,o)` | 标签词云/流 |
| `P.three(x,y,w,h,setup,draw,o)` | Three.js 嵌入 |
| `P.shell3d(o)` | 3D 壳体 |

### A7. 媒体（media.js）
| 方法 | 作用 |
|---|---|
| `P.img(src,x,y,w,h,o)` | 位图 |
| `P.clip(name,x,y,w,h,o)` | 内置片段 |
| `P.cameo(kind,cx,cy,size,o)` | 头像/角色剪影 |
| `P.browser(x,y,w,h,o)` | 浏览器窗框 |

### A8. 内置图标（doodles.js，`P.icon(name, x, y, size, o)`）
person, robot, wheel, file, terminal, gear, magnifier, bulb, wrench, eye, clock, hourglass, scissors, warn, door, flag, sun, stack, bird, plug, puzzle, brain, shield, rocket, fuse, spinner, chat, cpu, stop, books, sparkle。

> 内置**没有**：房子、工厂、商店、旅馆、住宅、汽车、火车、马车、树（树由 `P.tree` 提供）、人物以外的动物；缺的用几何原语手绘。

---

## B. Lib 内置组件全表（lib/，共 87 个方法）

> 签名细则以各文件头部注释为准；下表给出用途与关键入参。所有方法都受时间纪律约束。

### B1. 实物 / 财富积累（warm.js）——最务实，优先用
| 方法 | 用途 | 关键参数 |
|---|---|---|
| `P.ground(y,o)` | 横贯画面的起伏地面线 | `o.color/o.height/o.at` |
| `P.snowball(cx,cy,r,o)` | 可滚大、旋转的雪球 | `r/cx/cy` 可函数；`o.spin/o.color/o.edge/o.at` |
| `P.jar(cx,by,w,h,o)` | 玻璃罐装金币，液位上涨 | `o.level` 0..1 或函数；`o.label` |
| `P.coin(cx,cy,r=34,o)` | 一枚金币（固定橙金，不可改色） | `o.fall={from,at,dur,vanish}` |
| `P.tree(cx,by,size=320,o)` | 可生长、结果的树 | `o.grow` 0..1 或函数；`o.fruits` 数量或函数；`o.at` |
| `P.trail(pts,o)` | 蜿蜒路径 + 沿路径行走圆点 | `pts=[[x,y],…]`；`o.progress/o.walker/o.walkerColor/o.width/o.at`；返回 `pointAt(k)` |
| `P.hand(cx,cy,size=160,o)` | 侧面手套/手 | `o.rot/o.color/o.at` |
| `P.calendar(cx,cy,size=220,o)` | 台历 | `o.label` 字符串或函数；`o.at` |
| `P.tag(cx,cy,text,o)` | 贴物圆角标签，可数字滚动 | `o.size/o.color/o.bg/o.count={from,to,at,dur,fmt,prefix,suffix}/o.at` |

### B2. 闭环 / 关系图 / 流程
| 方法 | 文件 | 用途 |
|---|---|---|
| `P.loopRing(cx,cy,r,labels,o)` | gauges | 三节点圆环 + 顺时针箭头 + 行走圆点；正/负反馈闭环首选。`o.colors/o.pos(lt)→turns/o.nodeD/o.size/o.at`；返回 `{nodes,P}` |
| `P.stampF(x,y,str,o)` | gauges | 纸面橡胶章 |
| `P.loopTrack(cx,cy,rx,ry,stages,o)` | switches | 椭圆轨道节点 + 圆点游走。`stages=[{a,label,color,w}]`；`o.pos(lt)/o.size/o.bw/o.bh` |
| `P.mtag(x,y,w,label,o)` | switches | 等宽 mono 标签胶囊（哈希/工具名） |
| `P.breaker(x,y,o)` | switches | 墙面开关，拨上 ON 绿、trip 后拨下 OFF 红。`o.at/o.trip/o.w/o.h/o.label`；返回 `{tripped(lt)}` |
| `P.hbar(x,y,w,h,value,o)` | switches | 带阈值线的水平刻度条 |
| `P.door(x,y,label,o)` | switches | 门形标签，到点点亮 |
| `P.graph(o)` | flowgraph | 节点图 + 状态包沿边行走。`o.nodes=[{id,x,y,w,h,label,color,term,at}]`、`o.edges=[{a,b,cond,bend,d,color,label,lx,ly,at,sw}]`；返回 `{N,E,edge(a,b),run(visits,ro)}` |
| `P.packet(x,y,w,label,o)` | flowgraph | 信封状数据包层（配 `P.move` 移动）；`o.at/o.color/o.size/o.h/o.sub` |
| `P.switcher(x,y,o)` | flowgraph | 铁路道岔，活动刃随 `k(lt)→0..1` 转向；`o.ax/ay/bx/by/colorA/colorB` |
| `P.ckstack(o)` | flowgraph | 深度 3D 卡片堆叠（版本快照）。`o.cx/cy/w/h/gap/n/t(i)/label(i)/sub(i)/color(i)/tilt(lt)/glow(i,lt)/red(i,lt)` |
| `P.fsm(nodes,edges,o)` | fsm | 手绘状态机 + 游标沿路径游走。`nodes=[{id,x,y,w,label,color,font}]`、`edges=[[a,b,{bend,label}]]`；`cursor(path,u(lt),co)` |
| `P.plot(o)` | fsm | 坐标折线随移动 x 逐步画出。`o.{x,y,w,h,xs,ys,pts,reach(lt),color,xTicks,yTicks,xLabel,yLabel,dot,fill}`；返回 `{X,Y}` |
| `P.netgraph(o)` | layers | 随时间生长的标注节点网络。`o.{x,y,w,h,nodes,edges,upto,t(k),size,color(node),hl(id,lt),ehl(edge,lt),hide}`；返回 `{E,N,pos(id)}` |
| `P.layers3d(o)` | layers | CSS-3D 层板堆叠 + 屏幕投影 |
| `P.fcard(x,y,w,name,rows,o)` | layers | 可加减行、划线、高亮的文件卡。`rows=[{text,at,color,add,strike,mark,sw}]` |
| `P.flip(cx,cy,w,h,front,back,o)` | layers | 翻面卡片；`front/back={text,color,size,font,lines}`；`o.at/o.dur` |
| `P.space3d(o)` | pointcloud | 透视 3D 点云。`o.{cx,cy,R,f,pts:[{p:[x,y,z],color,label,r}],at(i),rot(lt),box,labelAt(i),size,hi(i,lt),op(i,lt)}`；返回 `proj(p,lt)` |
| `P.chunkText(x,y,w,o)` | pointcloud | 文字按片段上色（切割标记穿过时） |
| `P.lanes(o)` | pointcloud | 双泳道节点 + 箭头，末端可连虚线。`stations=[{label,icon,color,lane}]`、`x0,dx,y0,y1,w,h,at(i)`、`link:[i,j]` |
| `P.stageDots(steps,cur,o)` | gates | 一行圆点标注当前阶段。`steps=[{label,color}]`；`o.at/o.x/o.y/o.gap` |
| `P.gates3d(o)` | gates | 纵深 3D 门洞队列，数据包穿行。`o.{cx,cy,w,h,gap,persp,steps,at(i),view(lt),pos(lt),pass(i),label}` |
| `P.pkt(label,w,fn,o)` | gates | 跟随路径的胶囊层；`fn(lt)→{x,y,c?,op?,rot?}` |

### B3. 图表 / 计量 / 排名 / 占比
| 方法 | 文件 | 用途 |
|---|---|---|
| `P.hist(o)` | meters | 时间直方图，达标绿、超容红。`o.{x,y,w,h,data,ok,bin,span,cap,maxV,clock(lt),at,tick}`；返回 `{X,Y,base,clock}` |
| `P.meter(x,y,w,h,level,o)` | meters | 竖柱液位表，超限变红。`o.warn=0.9/o.color/o.label/o.size/o.at` |
| `P.clock(cx,cy,d,turns,o)` | meters | 秒表表盘，指针随 `turns(lt)→圈数` |
| `P.tank(x,y,w,h,segs,o)` | gauges | 容量罐，超容溢出变红。`segs(lt)→[{v,color}]`；`o.cap/o.fmt(total,lt)/o.labelY/o.size/o.at` |
| `P.gauge(cx,cy,r,value,o)` | gauges | 半圆仪表。`value(lt)→0..1`；`o.zones=[[v0,v1,color]]/o.ticks=[[v,text]]/o.label(lt)/o.size` |
| `P.badge(x,y,name,o)` | scorecard | logo + 名字徽标。`o.at/o.size/o.logo/o.logoSize/o.color` |
| `P.scoretubes(x,y,items,o)` | scorecard | 并排刻度管。`items=[{label,color}]`；`o.val(i,lt)/o.extra(i,lt)/o.levels/h/tw/gap` |
| `P.ruler(x,y,w,items,o)` | scorecard | 分段彩色尺子。`items=[{label,color}]`；`o.h/o.size` |
| `P.rankList(o)` | ranking | 排行榜，名次随分数平滑滑动。`o.{x,y,w,rowH,gap,items:[{id,label,color}],pos(id,lt),show,score(id,lt),size,cut,cutLabel,nums}`；返回 `{Y,rows,step}` |
| `P.tower(cx,y,w,h,o)` | ranking | 层板堆叠模型（建筑/分层）。`o.at/o.color/o.label/o.n` |
| `P.radar(cx,cy,r,axes,vals,o)` | radar | 雷达图。`axes=[{label,color}]`；`vals(lt)→[0..1]`；`o.color(lt)/o.size` |
| `P.msgs(x,y,rows,o)` | radar | 聊天气泡堆，可卷成一张卡。`rows=[{role,w,color,label}]`；`o.roll(lt)/o.card={x,y,w,h,color,text}` |
| `P.cells(o)` | cells | 方格按读数顺序点亮。`o.{x,y,cols,rows,cell,gap,n(lt),color(i),op(i,lt,n),at}`；返回 `{X(i),Y(i),W,H}` |
| `P.win(o)` | cells | 带标题框和计数的方格窗（cells 增强） |
| `P.place3d(L,fn,origin,persp=1400)` | cells | 逐层 3D 变换；`fn(lt)→{x,y,z,ry,rx,s,op}` |
| `P.strip(x,y,w,h,o)` | segments | 分段横向条（预算/占比）。`segs(lt)→[{v,color,label}]`、`o.max/o.hit(lt)/o.wave(lt)/o.n` |
| `P.waffle(x,y,cols,rows,cell,o)` | waffle | 人群小人矩阵，占比一目了然。`o.state(i,lt)→[from,to,k]/o.at/o.stagger`；返回 `{cx(i),cy(i)}` |
| `P.term(x,y,w,h,o)` | terminal | 终端窗口，行内 `{r:红}` 标记。`o.title/o.size/o.lines(lt)→[str]/o.color/o.cursor(lt)` |
| `P.gantt(o)` | terminal | 甘特时间条 + 播放头。`o.{x,y,w,lanes:[{label,color}],span,clock(lt),bars:[{lane,a,b,label,color,ghost}],labelW}` |
| `P.flow(pts,packets,o)` | terminal | 数据包沿折线飞行。`packets=[{t,label,color,w,dur,stay,ease}]`；`o.dur/h/size/fade` |

### B4. 卡片 / 文本 / 消息 / 文件 / 角色
| 方法 | 文件 | 用途 |
|---|---|---|
| `P.memfile(x,y,w,rows,o)` | notes | 记事本文件卡，逐行写出。`rows=[{text,at,color,size}]`；`o.name/o.rowH/o.size/o.color/o.h`；返回 `{L,rowY(i),h,texts}` |
| `P.mcard(x,y,w,h,o)` | notes | 折角便签卡。`o.title/o.body/o.color/o.fill/o.size/o.date/o.bcolor` |
| `P.markLines(hnd,i0,i1,o)` | notes | 给已写出的文字按行刷荧光笔 |
| `P.msgcol(o)` | messages | 消息列（角色标签 + 条宽）。`o.{x,y,rowH,gap,tagW,n,size,roles,tagSize,labelW,row(i,lt)→{role,w,label,color,fill,op,dx,dy,tc,after,font,size}}` |
| `P.flip2(cx,cy,o)` | messages | 双面翻转卡；返回 `{F,Bk}` 两个 builder；`o.flip(lt)→0..1/o.axis/o.op(lt)` |
| `P.cellgrid(x,y,cols,rows,cell,o)` | messages | 按顺序点亮的格子网格 |
| `P.seq(o)` | sequence | 双生命线时序图 + 信封飞行。`o.{xl,xr,y0,y1,at,left:{label,logo,color},right:{…},headY}`；返回 `send(y,dir,t,label,o)` |
| `P.jsonPanel(x,y,w,h,frames,o)` | sequence | 按帧打字的 JSON 卡（键紫/串绿/数橙高亮）。`frames=[{t,lines,title,color}]` |
| `P.fold3d(cards,o)` | sequence | 卡片折成姓名标签。`cards=[{x,y,w,h,name,sub,color,lines}]`；`fold(i,lt)→0..1` |
| `P.stack3d(o)` | sequence | CSS-3D 层板堆叠，层色随时间变化。`o.cx/cy/w/h/gap/layers=[{label,at}]/color(i,lt)/tilt(lt)` |
| `P.dlg(x,y,w,cmd,o)` | dialog | 确认弹窗（机器人 + 两按钮）。`o.at/o.dur/press/deny/head/info:[str]/yes/no/cmdColor/size`；返回 `{L,h}` |
| `P.lock(cx,cy,s=60,o)` | dialog | 挂锁，可开盖。`o.color/o.open:t` |
| `P.plates3d(o)` | dialog | 筛盘 3D 堆叠（粗→细孔）。`plates=[{label,color}]/at(i)/tilt(lt)/alpha` |
| `P.receipt(x,y,w,o)` | receipt | 小票逐行打印。`rows=[[左,右]]`、`rowT(i)/winH/rowH/size/title/color/total(lt)` |
| `P.zipper(o)` | receipt | 双列逐行对比，匹配行合拢。`o.{x,y,cw,gap,rows:[{a,b,h,size}],head(lt),state(i,lt)→idle/ok/bad/new}` |
| `P.flipcard(x,y,w,h,front,back,o)` | tower | 翻牌卡；`front/back=[title,sub]`；`o.flip/o.color/o.backColor` |
| `P.memcard(x,y,w,h,name,o)` | tower | 折角文件卡 + 标签。`o.tag/o.lines/o.sub/o.color/o.size/o.subSize` |
| `P.tower3d(o)` | tower | 层板塔。`levels=[{w,h,color,draw(L,x,y,w,h)}]`、`dz/persp/at(i)/rot(lt)`；返回 `{S,z(i),proj(x,y,z,lt)}` |
| `P.shelf(o)` | bookshelf | 3D 书架，书脊宽窄高低。`books=[[name,width,height]]`、`color(name,i)/rows/hero/tilt(lt)/dim(lt)` |
| `P.ftile(x,y,w,h,name,o)` | filetree | 小文件卡（顶部 mono 名 + 代码灰线）。`o.at/o.color/o.lines/o.size/o.dur` |
| `P.filetree(x,y,list,o)` | filetree | 缩进目录树 + 引导线。`list=[[label,depth,'d'|'f']]`；`o.indent/rowH/size/color(row)` |
| `P.fly(label,from,to,t0,o)` | filetree | 标签沿弧线飞到目标。`o.color/w/size/dur/arc/until` |
| `P.bot(cx,cy,s,name,o)` | bots | 可移动机器人 + 名牌。`o.color/chipW/size/label` |
| `P.env(o)` | bots | 弧线飞行信封。`o.from/to/t0/dur/arc/color/label/until` |
| `P.jfile(x,y,w,h,name,rows,o)` | bots | 追加行的文件卡，新行闪黄。`rows=[{t,text,color}]`；`o.color/size` |
| `P.timer(x,y,fn,o)` | bots | 时钟 + 实时读数；`fn(lt)→str`；`o.color/size/icon` |
| `P.demo(x,y,o)` | debris | “示意”灰标签（虚构例子/数字）。`o.label/w/at` |
| `P.fall(L,t,o)` | debris | 让整层掉落出屏。`o.spin/dx/g/origin` |
| `P.srv(x,y,w,h,label,o)` | debris | 容器/服务器盒 + 标题。`o.color/logo/fill/size` |

### B5. 网格 / 矩阵 / 管线
| 方法 | 文件 | 用途 |
|---|---|---|
| `P.matrix(o)` | matrix | rows×cols 网格收束到中心枢纽（N×M → N+M）。`o.{x,y,cw,ch,gap,rows:[{logo,label,color}],cols:[{logo,label}],fillAt(i,j),collapse,hub:{x,y,label,color,logo},at,head}`；返回 `{count(lt),hubAt}` |
| `P.tape(x,y,w,h,items,o)` | matrix | 一行行消息向上滚动的日志窗 |
| `P.editor(x,y,w,h,o)` | matrix | 手绘编辑器窗口 |
| `P.flipc(cx,cy,o)` | matrix | 双面 CSS-3D 翻转卡 |
| `P.stage3d(o)` | matrix | 带深度平面的 CSS-3D 舞台 |
| `P.pipeline(o)` | pipeline | 数据包沿一列步骤下行，每步把片段飞入结果面板（或飘出灰 null）。`o.{x,y,w,h,gap,at,step|times,ctx,segs:[{name,color,out,frag,tok}],panel:{x,y,w,rowH},emitColor(i)}`；返回 `{tIn(i),tOut(i),total(lt),slot(i)}` |

---

## C. 选型提示（知识讲解片）

- **闭环循环**：`loopRing`（三节点）/ `loopTrack`（椭圆）/ `graph.run`（带行走包）/ `fsm.cursor`。
- **财富 / 积累 / 分化**：`coin` + `jar` + `tree` + `snowball` + `trail` + `waffle`（人群占比）。
- **对比 / 差距 / 排名**：`plot`（双线）、`rankList`、`scoretubes`、`ruler`、`strip`、`meter`/`tank`。
- **关系 / 网络 / 结构**：`netgraph`、`lanes`、`radar`、`matrix`、`gates3d`。
- **流程 / 时序 / 协作**：`seq`、`flow`、`pipeline`、`gantt`、`msgcol`、`msgs`。
- **个人 / 社会 / 身份**：`flip`/`flip2`/`flipcard` 翻面、`shelf`、`badge`、`dlg`。

## D. 内置缺失（需几何原语手绘）

房子、工厂、商店、旅馆、住宅、汽车、火车、马车、桌椅、桥梁、货币以外的商品；人物只有剪影/机器人。这些场景用 `box/rect/circle/line/path/curve/arrow` 组合手绘，参照 005 项目 `p05/p06/p12.js` 的画法。
