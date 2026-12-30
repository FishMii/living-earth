const GROUPS={Zodiac:'#C9785D','Lunar New Year':'#C25450',Animals:'#6F9A55',Forest:'#3E7C72'};
// name, groups (first = Primary), added, location
const RESIDENTS=[
['Mochi',['Zodiac','Animals'],'2026-12-28','Petaling Jaya, Malaysia'],
['Pebble',[],'2026-12-20','Kyoto, Japan'],
['Fern',['Forest'],'2026-11-02','Vancouver, Canada'],
['Clover',['Animals','Zodiac','Lunar New Year'],'2026-12-01','Dublin, Ireland'],
['Biscuit',['Lunar New Year','Animals'],'2026-10-15','Penang, Malaysia'],
['Willow',['Forest','Animals'],'2026-09-09','Oslo, Norway'],
['Maple',['Forest'],'2026-12-30','Montreal, Canada'],
['Sunny',['Zodiac'],'2026-08-21','Cairo, Egypt'],
['Olive',['Animals'],'2026-11-18','Athens, Greece'],
['Hazel',[],'2026-07-04','Lima, Peru'],
['Poppy',['Lunar New Year'],'2026-12-11','Taipei, Taiwan'],
['Acorn',['Forest','Zodiac'],'2026-06-30','Hobart, Australia']
].map(([name,groups,added,place],i)=>({id:'LE-'+String(i+1).padStart(4,'0'),name,groups,added,place}));
