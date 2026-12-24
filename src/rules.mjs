// Match positive requests only. A narrowly scoped veto takes precedence for output and permission.
export const intents = {
  stage: [
    ['reverse', /反推|参考片分析|拆解.{0,5}(视频|运镜)|分析.{0,8}(视频|短片|参考片|镜头)|参考视频.{0,8}(提炼|拆解|分析|节奏)|(?:analy[sz]e|study|reverse.engineer|break down).{0,30}(?:video|clip|footage|shot)|video study/i],
    ['look', /(?:精修|调整|修一下|改善|改进|改改|优化|提升).{0,13}(?:材质|质感|光照|布光)|材质.{0,6}(精修|假|塑料|反光|改善|不对)|像塑料|(?:improve|fix|refine|study).{0,30}(?:material|shader|surface|lighting)|looks? like plastic/i],
    ['repair', /(?:现有|原来|已有|这个|现在|之前|原版|整体|重新).{0,10}(?:不够|模型|村|精修|场景|工程|作品|项目|优化)|精修|返修|重做|重制|改进|升级|改一下|穿模|修一下|修一修|再修|翻新|不自然|不真实|很假|细节太少|好假|显得假|一眼假|都糊|比例不对|优化一下|太假|太糊|不精致|像玩具|太艳|不够|失焦|塑料感|修复.{0,5}(?:工程|模型|画面|穿插)|\b(?:fix|refine|upgrade|existing|redo|improve|rework|rebuild|blurry|clipping)\b|looks? (?:fake|like a toy)/i]
  ],
  subject: [
    ['world', /村庄|村子|村落|村寨|小村|山村|乡村|渔村|村里|整村|整个村|茶山|城市|古都|京师|长安城|北京城|整座北京|胡同|巷子|街巷|小巷|老街|条街|市井|夜市|集镇|城区|城池|三维地图|3D地图|园区|园林|园子|院落群|步行街|集落|高架路|高速公路|农场|田野|梯田|丛林|密林|群山|海岸线|沙滩|海滩|岛屿|海岛|城镇|古镇|古城|街区|街道|小镇|广场|码头|场景地图|沙盘|集市|港口|灯市|街市|整座城|全城|山谷|森林|茶园|沙漠|峡谷|山脉|环境场景|\b(?:village|hamlet|town|city|alley|block|courtyard complex|metropolis|farm|diorama|terrain|island|beach|cityscape|district|street|plaza|harbou?r|port|wharf|marketplace|forest|valley|landscape|canyon|desert)s?\b/i],
    ['vehicle', /汽车|赛车|摩托|自行车|轿车|越野车|旅行车|飞机|客机|飞船|航天器|轮船|帆船|游艇|船体|单车|山地车|列车|高铁|地铁列车|火车|卡车|跑车|巴士|车身|轮胎|\b(?:car|bike|motorcycle|bicycle|truck|racecar|vehicle|truck|sailboat|yacht|ship|spaceship|airplane|aeroplane|aircraft|train|station wagon)s?\b/i],
    ['arch', /屋子|窗户|窗框|门楼|民居|茶室|大楼|小楼|公寓|小店|楼房|商店|展馆|展厅|小院|宅子|大屋|客厅|书房|榫卯|屋檐|外立面|亭子|牌坊|庙宇|祠堂|城墙|城门|古塔|宝塔|佛塔|阁楼|四合院|宫阙|宫门|院子|卧房|桥面|建筑群|石桥|大桥|吊桥|栈桥|房子|房屋|房间|木屋|住宅|屋顶|建筑|灯塔|别墅|室内|房间|办公室|卧室|咖啡[店馆]|厨房|小屋|茶坊|木作铺|书店|大殿|故宫|天坛|古建|寺庙|楼阁|宫殿|博物馆|车站|教堂|厂房|水电站|城堡|桥梁|木桥|拱桥|庭院|餐厅|旅店|工作室|\b(?:lighthouse|building|architecture|tower|hut|apartment|façade|facade|restaurant|home|shrine|window|house|interior|room|bedroom|kitchen|cabin|cottage|temple|castle|palace|bridge|workshop|shop|station|courtyard|studio|cafe|library|plant room)s?\b/i],
    ['human', /人物|角色|人像|盔甲|铠甲|头盔|士兵|侠客|小人|小孩|武将|渔夫|猎人|脸部|人脸|手办|拟人|巫师|女巫|女孩儿|女主|男主|布料|裙子|衣裙|斗篷|肖像|服装|衣服|少女|少年|年轻人|工人|老人|武士|骑士|装帧师|宇航员|舞者|手指|人体|小女孩|男孩|女孩|男人|女人|汉服|\b(?:character|woman|man|girl|boy|person|people|human|portrait|costume|outfit|clothing|figurine|armor|armour|soldier|cape|dress|wizard|knight|astronaut|bookbinder|dancer)s?\b/i],
    ['object', /茶具|陶罐|茶壶|紫砂壶|汤碗|盖碗|瓷碗|砂锅|咖啡机|水龙头|闹钟|腕表|怀表|钟楼机芯|手机|笔记本电脑|电脑|显卡|鼠标|台式机|遥控器|电扇|风扇|留声机|游戏机|扬声器|相机|一支镜头|单反镜头|摄影镜头|光圈|镜筒|无人机|机械臂|机甲|机芯|仪器|发电机|发电站设备|机箱|收纳盒|箱子|行李箱|沙发|灯具|盏灯|夜灯|眼镜架|眼镜框|眼镜|吊灯|壁灯|钢笔|钢琴|小提琴|首饰|戒指|项链|珠宝|耳环|背包|皮包|手提包|皮鞋|运动鞋|球鞋|积木|玩具车|船模|雕塑|徽章|纽扣|镜间快门|镜头拆解|机械|器械|机器人|磨豆机|齿轮|发动机|涡轮|螺栓|手表|钟表|耳机|电话|打字机|录音机|收音机|开盘机|键盘|手柄|音箱|望远镜|水壶|乐器|吉他|家具|桌子|椅子|台灯|灯罩|产品|\b(?:camera|lens|shutter|teapot|pottery|vessel|espresso|kettle|sofa|smartphone|laptop|computer|phone|ring|jewelry|jewellery|pendant|earring|glasses frame|sneaker|boot|shoe|bag|backpack|sculpture|statue|chess piece|machine|motor|engine|gear|robot|grinder|watch|clock|speaker|product|guitar|device|chair|table|lamp|desk|headphone|turbine|keyboard)s?\b/i],
    ['glass', /杯|茶汤|玻璃|香水|高脚杯|水滴|水珠|饮料|水壶里的水|液体|瓶|水面|水波|液面|水晶|酒壶|\b(?:glass|liquid|cup|vase|goblet|bottle|crystal|mug|wineglass|meniscus)\b/i],
    ['nature', /植物|动物|生物|盆栽|一片叶|柿子|草丛|青草|盆景|兰花|牡丹|莲花|樱花|花束|散尾葵|荷花|蒲公英|枫叶|松林|小树|木棉|小鹿|猎犬|小马|骏马|白马|海豚|章鱼|小熊|龙虾|鹦鹉|海龟|巨龙|飞龙|神兽|毛茸茸|兔子|熊猫|蕨叶|蕨类|花朵|花瓣|玫瑰|树叶|片叶|树木|棵树|茶树|古树|树枝|松树|竹子|猫|小狗|犬|鸟|蝴蝶|鲸|鱼|狐狸|狮子|恐龙|昆虫|蘑菇|\b(?:plant|animal|fern|leaf|leaves|flower|grass|horse|dragon|creature|elephant|deer|rabbit|panda|tree|cat|kitten|puppy|dog|bird|butterfly|whale|fish|fox|lion|insect|mushroom)s?\b/i]
  ],
  output: [
    ['print', /3\s*d\s*打印|三维打印|打印出|可打印|打印一|打印模型|切片|光固化|\b(?:3d[ -]?print\w*|fdm|sla|stl|3mf|printable)\b/i],
    ['explode', /拆开|拆给|拆一下|逐件拆|拆成零件|拆下来|可拆卸|拆解|分解图|爆炸图|爆炸视图|爆炸动画|拆装|回装|装回|拆散|零件分离|拆出来|\b(?:exploded|explode|disassembl\w*|reassembl\w*|teardown)\b/i],
    ['build', /建造过程|营造过程|施工过程|搭建过程|从地基|从无到有|逐层搭建|construction (?:sequence|process)|build sequence|from the ground up/i],
    ['walk', /漫游|游览|能进去|进去逛|逛一圈|随便逛|到处逛|随便走|随便转|绕着看|可以拖|自由转|拖拽|环视|点开|点击|走一圈|互动|交互|探索|网页|浏览器|网站上|自由进出|可旋转|自由移动|走进|走进去|能逛|能自己走|可玩的|能转动看|可拖动|能绕|第一人称|three\.?js|webgl|\b(?:interactive|walk|walkthrough|click|rotate|drag|browser|website|web|navigate|explore|first.person|orbit)\b/i],
    ['film', /动画|短片|成片|运镜|分镜|镜头运动|秒钟?的|长镜头|[0-9]\s*秒|[0-9]\s*fps|\b(?:film|cinematic sequence|animation|animate|shot list|tracking shot|fps|seconds?)\b/i]
  ]
};

export const probes = [
  [/山村|村庄|村子|村落|村寨|全村|整村|村里|茶山|小村|茶坡|茶垄|茶园|乡村|渔村|village|hamlet|tea field/i,
   '从山路或村口追到院坝、台阶和门槛。核对坡地高低两侧的柱脚、挡墙和排水沟。让不同住户的开间、维修痕迹与屋面年代有根据地变化。茶垄随等高线转弯，留出采摘通道，树冠下要看得见分叉和林缘过渡。保留地图底稿，将推演与测绘分开。',
   'Trace a route from the village edge to a yard, steps and threshold. Check uphill and downhill footings, retaining walls and drainage. Vary bays, repairs and roof age according to use. On tea slopes, bend rows along contours, leaving picking paths. Reveal forks beneath the canopy. Separate mapped evidence from invention.'],
  [/灯塔|lighthouse|beacon tower/i,
   '从礁石、塔基、砌体追到悬廊斜撑和灯室。检查楼梯顶部的检修口是否贯通。按截面构造菲涅尔透镜的中心镜、环棱、压圈和固定片，保留玻璃前后表面。从海面和灯室内部各查一次灯束方向与遮挡，标明体积光近似。',
   'Trace support from reef to footings, masonry, gallery struts and lantern. Check the stair opening through every deck layer. Section the Fresnel optic into bullseye, concentric steps, retaining rings and clips with front and back faces. Check beam occlusion from sea level and inside the lantern. Label volume approximations.'],
  [/光圈|镜片|一支镜头|单反镜头|摄影镜头|相机镜头|机械镜头|镜间快门|aperture|iris blade|camera lens|shutter/i,
   '沿光轴拆分镜筒、镜组、隔圈、光圈和螺纹压圈。检查叶片枢轴与拨环槽的约束，开、中、合三态均须保持搭接。用斜侧逆光检查镜片边厚和压圈座，防止玻璃悬空或穿框。',
   'Separate the barrel, glass groups, spacers, iris and threaded ring on the optical axis. Constrain blade pins to the actuator slots and keep overlap through open, intermediate and closed states. Rake light across edge thickness and retaining seats to expose floating or intersecting glass.'],
  [/磨豆机|coffee grinder|hand grinder/i,
   '顺着手柄销、曲柄、主轴、轴承和内磨芯检查传动。木柄只绕销轴转，外磨圈有独立固定点。贴近调节环看滚花的终止位置和磨芯间隙。',
   'Trace force through grip pin, crank, shaft, bearings and inner burr. Let the grip pivot on its pin and fix the outer burr separately. Inspect the knurl termination and burr gap.'],
  [/雨|暴风|风暴|海浪|浪花|\b(?:storm|rain|rainy|raindrop|waves|stormy)\b/i,
   '统一风向、重力与受力先后。仅在暴露面形成顺势水迹，背风和遮蔽面保留干区。让湿边改变反射和粗糙度，飞沫从可追溯的撞击处发出。不要用全屏雨纹盖住主体。',
   'Unify wind, gravity and impact order. Trace water down exposed surfaces and keep sheltered areas dry. Change roughness and reflection across the wet edge. Give spray a real impact origin and keep the subject legible.'],
  [/像玩具|塑料感|太假|好假|很假|一眼假|雷同|复制粘贴|都差不多|不够精致|looks? (?:fake|like a toy)|identical|plastic look/i,
   '暂时关掉颜色和雾，检查过粗的柱件、等宽倒角、重复间距及不合尺度的缝。对重复件分别改变结构原型、安装关系和使用状态，不能只随机改色或加脏。',
   'Temporarily remove color and fog. Check oversized members, identical bevels, repeated spacing and out-of-scale gaps. Vary construction, fitting and use across repeated units before changing colors or adding dirt.'],
  [/糊|失焦|模糊|看不清|blur(?:red|ry)?|out of focus/i,
   '同尺寸比较原始视口、源帧与输出。近物糊先查焦平面，移动才糊查快门，静止细纹消失再查 UV、纹理覆盖、采样、降噪和缩放。一次只改一项，禁止强锐化补焦。',
   'Compare viewport, source and export at equal size. Check focal plane for foreground blur, shutter for motion-only blur, then UV coverage, sampling, denoising and rescaling for lost static detail. Vary one factor at a time.'],
  [/匾额|招牌|牌匾|题字|字体|店招|signage|lettering|typeface/i,
   '先校字形、书写方向和原始宽高比，再在实体基底上制作字口、固定件与接触阴影。侧看字与板的间距，禁止横向拉宽字形。',
   'Check glyphs, reading direction and original aspect ratio. Seat strokes and fasteners on a solid backing, inspect their standoff from the side and avoid stretching type.'],
  [/太艳|刺眼|过饱和|低饱和|对比度太高|oversaturated|too bright|muted palette/i,
   '用灰阶复核主次和暗部层次，再查曝光、显示变换和溢出的颜色通道。控制大面积饱和度，只保留有依据的视觉重点。',
   'Review value hierarchy in grayscale, then exposure, display transform and clipped channels. Keep large areas restrained and reserve saturation for motivated accents.'],
  [/手工|木作|刨台|实木|木纹|木头|joinery|carpentry|wood grain/i,
   '沿构件的长轴排木纹，切面单独处理端纹。在接合处保留阴缝、榫肩或合理的紧固痕迹，常握处和背面反光应有差异。',
   'Align grain to the member and expose end grain at cuts. Preserve joint reveals, shoulders or fastening marks. Separate polish from handling and the untouched reverse.'],
  [/古建|明代|明朝|万历|唐代|唐朝|宋代|宋朝|汉代|汉唐|清代|清朝|历史|复原|古城|museum reconstruction|historical|heritage/i,
   '先定年代和地域。对照平面、立面、同期实物及修缮记录。为轮廓、装饰和配色分别注明依据，缺失部分允许推演并可单独隐藏。',
   'Fix the period and region. Cross-check plans, elevations, period objects and repair records. Record the evidence for silhouettes, ornament and color. Make inferred parts separately hideable.'],
  [/灯罩|lamp shade|lampshade/i,
   '先定灯座接口与拆装方向，沿最窄镂空处量壁厚，检查拼缝是否压到薄弱区。装配与热环境没有实测时分别标为待验证。',
   'Establish socket fit and insertion direction. Measure the narrowest web and keep seams away from weak points. Mark untested fit and thermal behavior separately.'],
  [/三维打印|3\s*d[\s-]*print|3\s*d\s*打印|fdm|stl|切片/i,
   '按装配方向安排分件与定位面，标注公差来源。区分可打印几何检查、试打结果与实际适用性。',
   'Plan splits and registration along the assembly direction. Document tolerances. Distinguish geometry checks, printed tests and suitability in use.'],
  [/网页|浏览器|three\.?js|webgl|webgpu|website|browser|web demo/i,
   '在真实网页里验证交互与缩放，保留原有入口和返回路径。检查颜色空间、相机范围、贴图显存和阴影覆盖，记录测试设备、视口、绘制调用和帧时。低配回退明确标注。不能以截图替代漫游测试。',
   'Test interaction and zoom in the running page. Preserve entry and return paths. Check color spaces, camera bounds, texture memory and shadow coverage. Log device, viewport, draw calls and frame time. Label fallbacks. Test the navigable scene itself.'],
  [/glb|gltf|fbx|unity|unreal|ue5|godot/i,
   '导出前核对坐标轴、单位、贴图打包、法线和动画范围。在目标环境重新导入，比较尺寸、枢轴、材质和可播放轨道。',
   'Check export axes, units, packed maps, normals and animation range. Reimport into the target environment and compare dimensions, pivots, materials and playable tracks.']
];
