// Editorial comparisons only. No input is matched against these strings.
// The Studio server never reads this file when constructing a model request.
export const cases=[
 {id:'aperture',label:['老镜头','Camera lens'],views:[
  {
   label:['拆开演示','Show the iris'],
   request:['拆开一支老镜头，让我看懂光圈是怎么动的。','Open an old lens so I can see how the iris moves.'],
   body:['把光圈座留在镜筒里作固定参照。先沿光轴取下前压圈和前镜组，露出拨环。转动拨环时，叶片一端绕固定销转，另一端的随动销沿槽移动。停在半开位置，斜看相邻两片是否仍有搭接。最后按原轴线回装，检查前镜片边缘能否贴回座肩。','Keep the iris carrier fixed inside the barrel. Remove the retaining ring and front group along the optical axis to expose the actuator. As the ring turns, each blade pivots on its fixed pin while a follower travels along a slot. Pause halfway and check overlap from a glancing angle. Reassemble on the same axis and inspect the glass against its seat.']
  },{
   label:['整机陈列','Keep it intact'],
   request:['同一支老镜头，不能拆。近看要知道主人习惯怎么握它。','Same lens, kept intact. Show where its owner used to grip it.'],
   body:['保持镜筒闭合。把最常被拇指推过的对焦环凸棱磨亮，凹槽内留住消光漆。靠机身一侧不易碰到的压圈保留完整涂层。让这两处同时落进一条窄反光里，慢慢转动整支镜头。正看能读出刻字，侧看才能分辨凸棱的亮边，磨损不能像印上去的一圈白线。','Keep the barrel closed. Polish the ridges where a thumb turns the focus ring and keep dark paint in the troughs. Preserve the protected finish near the mount. Sweep one narrow reflection across both areas by turning the whole lens. The marks should read head-on, while the burnished edges appear at a grazing angle. Reject a flat painted stripe.']
  }]},
 {id:'chair',label:['戏院座椅','Theater seat'],views:[
  {
   label:['两次回弹','Two rebounds'],
   request:['老戏院坐垫刚翻起来还会晃两下。侧面锁机位，全片无人。','An empty theater seat bounces twice as it folds. Lock the side view.'],
   body:['建一把老戏院折叠椅，过道侧面固定机位，全片无人。暗红绒面坐垫连木底板独立建模，绕铸铁侧架上的横轴翻起。开场刚碰到橡胶限位块，向外回弹两次，第二次幅度减半，最后贴稳。让磨白的坐垫前缘始终露在扶手外，能从侧面看清它与靠背间的缝隙两度开合。逐帧检查轴心不漂、椅架不晃、坐垫不穿靠背。','Lock the camera on the aisle side of an empty theater seat. Give the red velvet cushion and its wooden base a horizontal pivot on the cast-iron frame. Begin at the rubber stop. Rebound twice, halving the second movement, then settle. Keep the worn front lip visible beyond the armrest so the gap closes twice. Check the fixed hinge, frame and seat-back clearance frame by frame.']
  },{
   label:['锈死的转轴','Frozen hinge'],
   request:['坐垫已经锈死。在旧物网站上让人随手转到背面看。','The hinge has seized. Let shoppers turn the seat around on a resale site.'],
   body:['为旧物网站建一把老戏院折叠椅，坐垫暂按放平姿态锁死。两侧铁轴与轴套接缝处做出连成一片的鼓胀锈壳，盖住旧磨痕。补全弧形木靠背的厚度、背面固定压条、螺钉和座底托架，木板边缘露出磕掉的漆层。拖动时整椅绕自身中心竖轴旋转，坐垫与椅架保持固定。转至斜后方检查压条贴合木背，侧架内侧无破面。','For a resale viewer, assume the cushion is seized in the lowered position. Bridge the spindle and sleeve seams with raised corrosion over the old wear paths. Give the curved back thickness, retaining strips, screws and seat brackets. Rotate the whole chair about its vertical center, keeping the hinge fixed. From a rear angle inspect strip contact and interior frame faces.']
  }]},
 {id:'beacon',label:['海上灯塔','Lighthouse'],views:[
  {
   label:['暴雨当夜','Storm watch'],
   request:['一座仍在值守的灯塔。风雨很大，但想看清光从哪里来。','An operating beacon in a storm. Keep the source of its light legible.'],
   body:['从海面的低视角沿悬廊底部找一条能看到灯室的视线。以转动的环棱透镜为光源定位依据，雨幕里可见的亮带应随灯室立梃的遮挡短暂变窄。迎风玻璃上让水膜偏向一侧，背风压条旁保留几块清晰玻璃。将亮带扫过一根立梃，检查外部光束的缺口是否与这根立梃对齐。','Find a low sea-level sightline past the underside of the gallery. Center the rotating stepped optic on the light. Let mullions briefly narrow the illuminated rain. Push water across the windward panes and keep small clear patches behind sheltered beads. Check that a break in the beam lines up with the post that casts it.']
  },{
   label:['海水退去','After retreat'],
   request:['同一座灯塔，海已经消失。不要字幕，怎么看出这里曾经有水？','Same tower after the sea has gone. Communicate its past without captions.'],
   body:['在塔基和旁边两根旧泊柱上校准同一段潮间带，保留断续的附着壳和向下延续的冲刷槽。让后来堆积的风沙只从背风侧埋住这条旧界线的一部分。视点贴近泊柱，先让观众看清壳层截面，再沿同一高度找到塔基上的对应痕迹，最后露出两者之间干裂的海床。旧水线必须共享世界高度，不能顺着沙丘起伏。','Align a former tidal band across the base and two old mooring piles. Keep broken shell clusters and scour channels below it. Later sand buries only part of the band on the lee side. Start close to one pile, follow the same elevation across to the tower and reveal cracked seabed between them. The marks must share a world elevation instead of following the dunes.']
  }]},
 {id:'hamlet',label:['山村沙盘','Tea village'],views:[
  {
   label:['高处俯看','From above'],
   request:['村子像一盘积木。只能从山顶俯瞰，别改地形和道路。','My village looks like blocks. Keep the terrain and streets fixed. Only the summit view matters.'],
   body:['锁住山顶观察点，先把屋顶投影叠到原路网上，找出等距排列最明显的那排房。沿坡折调整院落的前后错让，靠主路的屋面给作业场留空，坡缘的屋脊随可用台地收短。把茶垄转向与田埂的断口连起来，保留沿等高线的采摘通道。缩回最远视距检查屋群还会不会排成条码。窗棂背面无需加密。','Lock the summit view and compare roof projections with the existing paths. Find the most evenly spaced row. Stagger yards around breaks in slope, leave work courts by the road and shorten ridges on narrow terraces. Connect tea rows to field openings and keep picking routes open. Zoom out to check that roofs no longer form a barcode. Leave unseen window backs alone.']
  },{
   label:['走进院子','Walk inside'],
   request:['同一个村子，现在能沿茶坡走到每家背后，保留网页入口。','The same village is now walkable behind every house. Keep the existing web entry.'],
   body:['保留网页入口和原地形。沿茶坡走到第一户的门槛，查看靠山一侧的截水沟能否绕过台阶，坡下一侧的柱脚是否落在柱础上。回头从屋后查檐口底面、墙脚高差和窗洞进深。按临路、贴坡和架空三类院落修正不同的交接问题，再逐类实走，核查转弯时是否穿墙或突然换成薄片。','Keep the current web entry and terrain. Walk from tea rows to the first threshold. Trace uphill drainage around the steps and check that downhill posts land on footings. Turn behind the house to inspect soffits, changes in grade and window depth. Repair roadside, banked and raised yards by condition. Walk each type to catch clipping or sudden flat substitutes.']
  }]}
];
