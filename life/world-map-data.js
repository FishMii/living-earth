/* Official atlas: source coordinates, approximate geographic classification only.
 * No race ownership, invented settlements or political borders. Original PNG is unchanged.
 */
const WORLD_ATLAS={"version":"fantasy-atlas-1","image":"world-atlas.png","width":1672,"height":941,"cols":37,"rows":19,"home":"home_village","regions":[{"id":"celestial_realm","name":"Celestial Realm","zh":"天空神域","terrain":"sky islands","terrainZh":"天空岛屿","description":"Floating islands, white-and-gold architecture, the central sky city and its golden ring.","descriptionZh":"漂浮岛屿、白金色建筑、天空主城与中央金色圆环。","polygon":[[0,0],[0.23,0],[0.2,0.07],[0.25,0.15],[0.24,0.24],[0.17,0.3],[0.09,0.32],[0,0.32]],"raceTerritories":[],"cities":["sky_city"],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["sky_city"]},{"id":"eternal_snow_mountains","name":"Eternal Snow Mountains","zh":"永恒雪山","terrain":"mountains and glaciers","terrainZh":"雪山与冰川","description":"Continuous northern snow peaks, glaciers, icy valleys and snow-covered castles.","descriptionZh":"北方连续雪峰、冰川、冰雪山谷与冰雪城堡。","polygon":[[0.36,0],[0.74,0],[0.72,0.1],[0.75,0.2],[0.68,0.26],[0.6,0.25],[0.54,0.28],[0.48,0.24],[0.4,0.2],[0.34,0.1]],"raceTerritories":[],"cities":["snow_castle"],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["snow_castle"]},{"id":"demon_realm","name":"Demon Realm","zh":"魔界","terrain":"volcanic mountains","terrainZh":"火山山地","description":"Dark mountains, lava rivers, purple crystals, a dark castle and the northeastern volcano.","descriptionZh":"黑色山脉、熔岩河、紫色晶体、黑暗城堡与东北活火山。","polygon":[[0.74,0],[1,0],[1,0.42],[0.91,0.4],[0.84,0.36],[0.77,0.33],[0.7,0.3],[0.68,0.26],[0.75,0.2],[0.72,0.1]],"raceTerritories":[],"cities":["dark_castle"],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["dark_castle","northeast_volcano"]},{"id":"world_tree_forest","name":"World Tree Forest","zh":"世界树森林","terrain":"ancient forest and rivers","terrainZh":"古老森林与河流","description":"The World Tree, luminous springs, dense forest, lakes, waterfalls and settlements.","descriptionZh":"世界树、发光水源、茂密森林、湖泊、瀑布与森林聚落。","polygon":[[0.48,0.24],[0.54,0.28],[0.6,0.25],[0.68,0.26],[0.7,0.3],[0.77,0.33],[0.84,0.36],[0.91,0.4],[1,0.42],[0.89,0.45],[0.85,0.49],[0.8,0.53],[0.77,0.6],[0.7,0.65],[0.61,0.67],[0.52,0.65],[0.43,0.62],[0.42,0.51],[0.46,0.42],[0.49,0.33]],"raceTerritories":[],"cities":[],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["world_tree","forest_waterfalls"]},{"id":"emerald_plains","name":"Emerald Plains","zh":"翡翠平原","terrain":"plains and farmland","terrainZh":"平原与农田","description":"Green plains, rivers, fields, bridges, scattered forests, villages and castles.","descriptionZh":"绿色平原、河流、农田、桥梁、零散森林、村庄与城堡。","polygon":[[0.23,0],[0.36,0],[0.34,0.1],[0.4,0.2],[0.48,0.24],[0.49,0.33],[0.46,0.42],[0.42,0.51],[0.33,0.51],[0.26,0.48],[0.18,0.47],[0.1,0.46],[0,0.46],[0,0.32],[0.09,0.32],[0.17,0.3],[0.24,0.24],[0.25,0.15],[0.2,0.07]],"raceTerritories":[],"cities":["plains_castle"],"villages":["home_village","plains_settlement"],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["home_village","plains_castle","plains_settlement","plains_fields"]},{"id":"dragon_canyon","name":"Dragon Canyon","zh":"龙峡谷","terrain":"canyons and desert","terrainZh":"峡谷与沙漠","description":"Red rock plateaus, desert, ancient ruins, a natural arch, rivers and waterfalls.","descriptionZh":"红岩高地、沙漠、古代遗迹、天然岩拱、河流与瀑布。","polygon":[[0,0.46],[0.1,0.46],[0.18,0.47],[0.26,0.48],[0.33,0.51],[0.42,0.51],[0.43,0.62],[0.4,0.7],[0.32,0.73],[0.22,0.79],[0.12,0.83],[0,0.82]],"raceTerritories":[],"cities":[],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["canyon_arch","canyon_ruins"]},{"id":"emerald_archipelago","name":"Emerald Archipelago","zh":"翠海群岛","terrain":"islands and ocean","terrainZh":"群岛与海洋","description":"Green islands, beaches, reefs, luminous waters, whirlpools and island settlements.","descriptionZh":"绿色岛屿、沙滩、珊瑚礁、发光水域、漩涡与岛屿聚落。","polygon":[[1,0.42],[0.89,0.45],[0.85,0.49],[0.8,0.53],[0.77,0.6],[0.7,0.65],[0.61,0.67],[0.52,0.65],[0.43,0.62],[0.4,0.7],[0.32,0.73],[0.22,0.79],[0.12,0.83],[0,0.82],[0,1],[0.77,1],[0.76,0.83],[0.8,0.73],[0.87,0.68],[1,0.67]],"raceTerritories":[],"cities":["island_castle"],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["island_castle","sea_whirlpool"]},{"id":"frozen_volcanic_islands","name":"Frozen & Volcanic Islands","zh":"冰海与火山群岛","terrain":"ice and volcanic islands","terrainZh":"冰雪与火山岛","description":"Southeastern icebergs, snow-covered islands, polar waters and an erupting island volcano.","descriptionZh":"东南冰山、冰雪岛屿、极地海域与喷发中的海上火山。","polygon":[[1,0.67],[1,1],[0.77,1],[0.76,0.83],[0.8,0.73],[0.87,0.68]],"raceTerritories":[],"cities":[],"villages":[],"npc":[],"resources":[],"climate":null,"ecology":null,"events":[],"landmarks":["volcanic_island","ice_islands"]}],"places":[{"id":"home_village","name":"Home village","zh":"出生村庄","type":"village","x":580,"y":337,"region":"emerald_plains","description":"Existing village; the current game's local household and village activities.","descriptionZh":"原有游戏出生村庄的兼容锚点，家庭与村庄活动位于此处。","marker":true},{"id":"plains_castle","name":"Plains castle","zh":"平原城堡","type":"city","x":703,"y":388,"region":"emerald_plains","description":"Castle visible beside the river.","descriptionZh":"河流旁原图中的城堡。","marker":true},{"id":"plains_settlement","name":"Small settlement","zh":"小型聚落","type":"village","x":655,"y":340,"region":"emerald_plains","description":"Buildings among the green fields.","descriptionZh":"绿色平原中的建筑群。","marker":true},{"id":"plains_fields","name":"Fields","zh":"农田","type":"landmark","x":599,"y":394,"region":"emerald_plains","description":"Cultivated land near the river.","descriptionZh":"河流附近的农田。","marker":true},{"id":"sky_city","name":"Sky city","zh":"天空主城","type":"city","x":243,"y":158,"region":"celestial_realm","description":"The white-and-gold floating city and central golden ring.","descriptionZh":"白金色天空主城与中央金色圆环。","marker":true},{"id":"snow_castle","name":"Snow castle","zh":"冰雪城堡","type":"city","x":916,"y":121,"region":"eternal_snow_mountains","description":"A castle among the northern snowy peaks.","descriptionZh":"北方雪峰间的城堡。","marker":true},{"id":"dark_castle","name":"Dark castle","zh":"黑暗城堡","type":"city","x":1498,"y":170,"region":"demon_realm","description":"Dark towers surrounded by lava.","descriptionZh":"熔岩环绕的黑色尖塔建筑。","marker":true},{"id":"northeast_volcano","name":"Northeastern volcano","zh":"东北活火山","type":"landmark","x":1578,"y":90,"region":"demon_realm","description":"The large volcano in the northeast.","descriptionZh":"东北角的大型活火山。","marker":true},{"id":"world_tree","name":"The World Tree","zh":"世界树","type":"landmark","x":1099,"y":338,"region":"world_tree_forest","description":"The original luminous tree and its spring. Tap the tree itself; no marker covers it.","descriptionZh":"原图中的发光世界树及水源。直接点击树即可查看，不在树上绘制标记。","marker":false},{"id":"forest_waterfalls","name":"Forest waterfalls","zh":"森林瀑布群","type":"landmark","x":1042,"y":493,"region":"world_tree_forest","description":"Waterfalls descending through the ancient forest.","descriptionZh":"古老森林中层层流下的瀑布。","marker":true},{"id":"canyon_arch","name":"Natural rock arch","zh":"天然岩石拱门","type":"landmark","x":367,"y":603,"region":"dragon_canyon","description":"The large arch in the red canyon.","descriptionZh":"红色峡谷中的大型天然拱门。","marker":true},{"id":"canyon_ruins","name":"Ancient ruins","zh":"古代遗迹","type":"landmark","x":178,"y":700,"region":"dragon_canyon","description":"Ruins and buildings in the desert.","descriptionZh":"沙漠中的遗迹与建筑。","marker":true},{"id":"island_castle","name":"Island castle","zh":"海上城堡","type":"city","x":924,"y":831,"region":"emerald_archipelago","description":"Castle on an island in the southern sea.","descriptionZh":"南部海域岛屿上的城堡。","marker":true},{"id":"sea_whirlpool","name":"Ocean whirlpool","zh":"海洋漩涡","type":"landmark","x":1479,"y":545,"region":"emerald_archipelago","description":"The visible spiral in the eastern sea.","descriptionZh":"东部海域原图中的漩涡。","marker":true},{"id":"volcanic_island","name":"Volcanic island","zh":"东南火山岛","type":"landmark","x":1502,"y":718,"region":"frozen_volcanic_islands","description":"The erupting island volcano in the southeast.","descriptionZh":"东南海上喷发的火山。","marker":true},{"id":"ice_islands","name":"Ice islands","zh":"冰雪群岛","type":"landmark","x":1432,"y":817,"region":"frozen_volcanic_islands","description":"Icebergs and snow-covered islands.","descriptionZh":"冰山与冰雪岛屿。","marker":true}],"territories":[],"quests":[],"protectedAreas":[{"id":"world_tree","x0":1010,"y0":275,"x1":1185,"y1":399}]};

const ATLAS_HOME=WORLD_ATLAS.places.find(p=>p.id===WORLD_ATLAS.home);
const ATLAS_COLS=WORLD_ATLAS.cols,ATLAS_ROWS=WORLD_ATLAS.rows,ATLAS_COUNT=ATLAS_COLS*ATLAS_ROWS;
function atlasCell(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=WORLD_ATLAS.width||y>=WORLD_ATLAS.height)return -1;
 return Math.floor(y/WORLD_ATLAS.height*ATLAS_ROWS)*ATLAS_COLS+Math.floor(x/WORLD_ATLAS.width*ATLAS_COLS)
}
function atlasCellCenter(i){return [(i%ATLAS_COLS+.5)*WORLD_ATLAS.width/ATLAS_COLS,(Math.floor(i/ATLAS_COLS)+.5)*WORLD_ATLAS.height/ATLAS_ROWS]}
function atlasValidCells(a){return [...new Set((Array.isArray(a)?a:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<ATLAS_COUNT))]}
function atlasRegionAt(x,y){
 if(atlasCell(x,y)<0)return null;
 const u=x/WORLD_ATLAS.width,v=y/WORLD_ATLAS.height;
 return WORLD_ATLAS.regions.find(r=>{
  let inside=false;
  for(let i=0,j=r.polygon.length-1;i<r.polygon.length;j=i++){
   const [a,b]=r.polygon[i],[c,d]=r.polygon[j];
   const cross=(u-a)*(d-b)-(v-b)*(c-a);
   if(Math.abs(cross)<1e-10&&u>=Math.min(a,c)-1e-10&&u<=Math.max(a,c)+1e-10&&v>=Math.min(b,d)-1e-10&&v<=Math.max(b,d)+1e-10)return true;
   if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)inside=!inside
  }return inside
 })||null
}
function atlasNeighbors(i){
 const x=i%ATLAS_COLS,y=Math.floor(i/ATLAS_COLS);
 return [x>0?i-1:-1,x<ATLAS_COLS-1?i+1:-1,y>0?i-ATLAS_COLS:-1,y<ATLAS_ROWS-1?i+ATLAS_COLS:-1].filter(n=>n>=0)
}
function atlasFrontier(set){
 const out=new Set();for(const i of set)for(const n of atlasNeighbors(i))if(!set.has(n))out.add(n);
 return [...out]
}
function atlasDistance(i){
 const [x,y]=atlasCellCenter(i);
 return Math.hypot((x-ATLAS_HOME.x)*ATLAS_COLS/WORLD_ATLAS.width,(y-ATLAS_HOME.y)*ATLAS_ROWS/WORLD_ATLAS.height)
}
function atlasStarterLegacy(){
 const a=[];for(let y=0;y<19;y++)for(let x=0;x<37;x++)if(Math.hypot(x*8+4-133,y*8+4-68)<22)a.push(y*37+x);
 return a
}
// Old map artwork has no exact geographic correspondence. Preserve the original
// cell IDs in an archive, and transfer the same discovered-cell count and local
// footprint around the existing village's new anchor. Never wrap across edges.
function atlasUpgrade(s){
 if(s.worldMapVersion===WORLD_ATLAS.version&&Array.isArray(s.explored))return false;
 const had=Array.isArray(s.explored),old=atlasValidCells(had?s.explored:atlasStarterLegacy()),home=atlasCell(ATLAS_HOME.x,ATLAS_HOME.y);
 if(had&&!s.worldMapLegacy)s.worldMapLegacy={version:s.worldMapVersion||'legacy-map-37x19',explored:s.explored.slice()};
 const dx=home%ATLAS_COLS-16,dy=Math.floor(home/ATLAS_COLS)-8,set=new Set();
 for(const i of old){
  const x=i%ATLAS_COLS+dx,y=Math.floor(i/ATLAS_COLS)+dy;
  if(x>=0&&x<ATLAS_COLS&&y>=0&&y<ATLAS_ROWS)set.add(y*ATLAS_COLS+x)
 }
 set.add(home);
 const count=Math.max(1,old.length);
 while(set.size<count){
  const frontier=atlasFrontier(set).sort((a,b)=>atlasDistance(a)-atlasDistance(b)||a-b);
  if(!frontier.length)break;set.add(frontier[0])
 }
 // A malformed legacy save without the original home cell may need one extra
 // known cell; no valid old cell is discarded to force the count.
 s.explored=[...set].sort((a,b)=>a-b);s.worldMapVersion=WORLD_ATLAS.version;return true
}
function atlasKnown(s,x,y){const i=atlasCell(x,y);return i>=0&&Array.isArray(s.explored)&&s.explored.includes(i)}
function atlasDiscoverCells(s,cells){
 atlasUpgrade(s);const set=new Set(atlasValidCells(s.explored)),before=set.size;
 for(const i of atlasValidCells(cells))set.add(i);
 if(set.size>before)s.explored=[...set].sort((a,b)=>a-b);
 return set.size-before
}
function atlasReveal(s,n){
 atlasUpgrade(s);const set=new Set(atlasValidCells(s.explored));let added=0;
 n=Math.max(0,Math.min(ATLAS_COUNT,Math.floor(Number(n)||0)));
 for(let k=0;k<n;k++){
  const f=atlasFrontier(set).sort((a,b)=>atlasDistance(a)-atlasDistance(b)||a-b);
  if(!f.length)break;
  const next=f[Math.floor(Math.random()*Math.min(8,f.length))];set.add(next);added++
 }
 if(added)s.explored=[...set].sort((a,b)=>a-b);return added
}
function atlasDiscoveredRegions(s){
 const groups=new Map();for(const i of atlasValidCells(s.explored)){
  const r=atlasRegionAt(...atlasCellCenter(i));if(!r)continue;
  if(!groups.has(r.id))groups.set(r.id,[]);groups.get(r.id).push(i)
 }return groups
}
// Only an existing explicitly exploratory choice receives a local map discovery.
// Future events may opt in with geographicDiscoveryCells on their choice array.
function atlasEventDiscovery(s,event,choice){
 const explicit=choice?.geographicDiscovery;
 if(Array.isArray(explicit))return atlasDiscoverCells(s,explicit);
 const n=choice?.geographicDiscoveryCells??(event?.[2]==='An ordinary season'&&choice?.[0]==='Wander and think'?1:0);
 return n>0?atlasReveal(s,n):0
}
