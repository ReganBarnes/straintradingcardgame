// Each weapon tier is a matched pair. The fighter draws its ranged piece for ranged moves.
const forgeHouses = {
 'papa-herb': {
  weapons:['Briarblade','Copperleaf Falchion','Amberleaf Sabre','Solstice Rapier','Dawnpetal Edge','Thorncrest Gladius','Marigold Cleaver','Laurelbrand','Corona Longsword','Helios Greatblade'],
  ranged:'Sun caster', shields:['Oakleaf Roundel','Thornwall','Amber Targe','Sunburst Buckler','Dawnleaf Shield','Briar Bastion','Marigold Pavise','Laurel Rampart','Corona Aegis','Shield of High Noon'], power:1, shot:.94, guard:.49},
 'shroomette': {
  weapons:['Morel Wand','Bluecap Crook','Sporeglass Staff','Frostgill Rod','Embercap Sceptre','Starspore Cane','Amethyst Stave','Moonmilk Crozier','Aurora Focus','Mycelial Crownstaff'],
  ranged:'Spore lens',shields:['Morel Ward','Bluecap Veil','Sporeglass Halo','Frostgill Mirror','Embercap Halo','Starspore Screen','Amethyst Veil','Moongill Ward','Aurora Mirror','Celestial Gillward'],power:.91,shot:1.16,guard:.43},
 'ganjalf': {
  weapons:['Reed Pike','Marshland Lance','Gatewatch Spear','Grove Sentinel','Bronze Heron Pike','Banner Lance','Fortress Glaive','Irongate Pike','Crown Sentinel','High Warden Lance'],
  ranged:'Casting javelin',shields:['Reedwall','Marshgate Shield','Gatewatch Tower','Grove Bulwark','Heron Pavise','Bannerwall','Fortress Door','Irongate Wall','Royal Rampart','Warden Bastion'],power:.96,shot:1.07,guard:.60},
 'greenbeard': {
  weapons:['Cloudsplitter','Rainhorn Axe','Flashpine Hew','Runestone Hatchet','Thunderhook','Galefang Axe','Storm Anvil','Fjordbreaker','Tempest Crescent','Skyfall Greataxe'],
  ranged:'Storm rod',shields:['Cloudhide Targe','Rainhorn Rim','Flashpine Guard','Runestone Plate','Thunder Buckler','Galeward','Anvil Shield','Fjordwall','Tempest Targe','Skybreaker Aegis'],power:1.08,shot:1,guard:.46},
 'budette': {
  weapons:['Jade Knuckles','Lotus Wraps','Bronze Mantis Fists','Bamboo Strikers','Snapdragon Cestus','Reed Viper Claws','Pagoda Gauntlets','Twin Lotus Fists','Celadon Talons','Dragon Palm Cestus'],
  ranged:'Palm projector',shields:['Jade Wristguard','Lotus Bracer','Mantis Guard','Bamboo Cuff','Snapdragon Vambrace','Viper Wristplate','Pagoda Guard','Lotus Mirror','Celadon Bracer','Dragon Scale Guard'],power:1.13,shot:.88,guard:.45},
 'lady-haze': {
  weapons:['Rosevine Lash','Briar Ribbon','Velvet Barb','Silvercoil','Orchid Thorn','Silksteel Lash','Nightbloom Scourge','Rosethorn Chain','Royal Serpent','Queen of Thorns'],
  ranged:'Thorn spool',shields:['Rose Buckler','Briar Fan','Velvet Roundel','Silvercoil Mirror','Orchid Guard','Silksteel Fan','Nightbloom Buckler','Rosethorn Guard','Serpent Mirror','Thorn Queen Fan'],power:.97,shot:1.02,guard:.48},
 'purple-haze': {
  weapons:['Violet Fang','Nightglass Tanto','Venom Talon','Gloam Dagger','Widowblade','Crescent Shiv','Amethyst Kris','Moonshadow Knife','Eclipse Fang','Nightshade Reaper'],
  ranged:'Venom shuriken',shields:['Violet Wristplate','Nightglass Disc','Venom Scale','Gloam Buckler','Widow Guard','Crescent Disc','Amethyst Screen','Moonshadow Cuff','Eclipse Mirror','Nightshade Carapace'],power:1.01,shot:1.09,guard:.40},
 'alfredo-hemp': {
  weapons:['Quarry Mallet','Copper Ram','Basalt Knocker','Granite Driver','Furnace Maul','Iron Mammoth','Obsidian Pounder','Siege Bell','Mountain Forge','Worldbreaker'],
  ranged:'Quarry sling',shields:['Quarry Slab','Copper Ramplate','Basalt Wall','Granite Door','Furnace Shield','Mammoth Plate','Obsidian Wall','Siege Pavise','Mountain Gate','Worldstone Bulwark'],power:1.12,shot:.88,guard:.50}
};
function forgeCatalog(id,old,shield){
 const house=forgeHouses[id],names=shield?house.shields:house.weapons;
 const legacy=old.map(([name,price,value])=>[name,price,shield?Math.round(value*80)/100:Math.max(1,Math.round(value*.78))]);
 return legacy.concat(names.map((name,i)=>[name,Math.round((shield?850:1100)+(shield?240:310)*i+45*i*i),shield?Math.round((house.guard-.07+i*.11/9)*100)/100:Math.round((38+i*3.5)*house.power)]));
}


const rangedForgeNames={
 'papa-herb':['Briar Spitter','Copperleaf Caster','Amber Flare','Solstice Handbow','Dawnpetal Caster','Thorncrest Crossbow','Marigold Repeater','Laurel Arbalest','Corona Ballista','Helios Sunbow'],
 'shroomette':['Morel Lens','Bluecap Spitter','Sporeglass Prism','Frostgill Projector','Embercap Lens','Starspore Blaster','Amethyst Prism','Moonmilk Emitter','Aurora Lens','Mycelial Stargazer'],
 'ganjalf':['Reed Dart','Marsh Javelin','Gatewatch Pilum','Grove Harpoon','Heron Dart','Banner Javelin','Fortress Pilum','Irongate Harpoon','Crown Javelin','High Warden Bolt'],
 'greenbeard':['Cloudhide Rod','Rainhorn Spark','Flashpine Coil','Runestone Conduit','Thunder Pike','Gale Spindle','Anvil Coil','Fjord Caller','Tempest Conduit','Skybreaker Rod'],
 'budette':['Jade Palm','Lotus Projector','Mantis Needle','Bamboo Caster','Snapdragon Palm','Viper Projector','Pagoda Launcher','Temple Lotus','Cloudstep Palm','Dragon Lotus'],
 'lady-haze':['Rose Spool','Briar Sling','Velvet Thorn','Silvercoil Spool','Orchid Fang','Silken Barb','Nightbloom Spool','Rosethorn Caster','Serpent Coil','Thorn Queen Spool'],
 'purple-haze':['Violet Star','Nightglass Spinner','Venom Pinwheel','Gloam Star','Widow Spinner','Crescent Shuriken','Amethyst Star','Moonshadow Disc','Eclipse Spinner','Nightshade Star'],
 'alfredo-hemp':['Quarry Sling','Copper Cradle','Basalt Sling','Granite Bolas','Furnace Sling','Iron Mammoth Sling','Obsidian Cradle','Siege Slinger','Mountain Sling','Worldstone Hurler']
};
