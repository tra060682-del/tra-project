import {demoAiGenerationRegister} from '@/data/demo-ai-generation-register';
import type {CatalogueArtwork} from '@/lib/catalogue';

export const developmentDemoEnabled=process.env.NEXT_PUBLIC_SITE_URL==='https://tra-development.tra060682.workers.dev';

type SeedArtwork=[id:string,title:string,artistId:string,style:string,medium:string,priceInr:number,width:number,height:number,year:number,image:string,featured:boolean,reviewStatus:'approved'|'pending',description:string];

const seedArtworks:SeedArtwork[]=[
 ['art-001','Matsya Yugal — The Twin Fish','ar-01','Madhubani','Natural pigments on handmade paper',48000,56,76,2024,'/media/demo/art-001-matsya-yugal.webp',true,'approved','Two fish, symbols of fertility and good fortune in Mithila weddings, circle a blooming lotus. Every scale is filled with hand-drawn kachni lines.'],
 ['art-002','Kamdhenu at the Lotus Pond','ar-02','Pichwai','Natural pigments & gold leaf on cloth',385000,152,101,2023,'/media/demo/art-002-kamdhenu-lotus-pond.webp',true,'approved',"A herd of sacred cows rests beneath a flowering kadamba tree beside a lotus pond — Shrinathji's Gopashtami celebration painted on hand-woven cotton with gold leaf highlights."],
 ['art-003','Navaneeta Krishna','ar-03','Tanjore','Gold foil & gemstones on wood',225000,61,91,2024,'/media/demo/art-003-navaneeta-krishna.webp',true,'approved','Baby Krishna with his butter pot, enthroned beneath an ornate arch. Raised gesso work, 22-carat gold foil and Jaipur glass stones.'],
 ['art-004','Evening on the Palace Terrace','ar-04','Rajput Miniature','Mineral pigments on wasli paper',165000,30,42,2023,'/media/demo/art-004-evening-palace-terrace.webp',true,'approved','A royal couple shares a quiet dusk on a marble terrace, rendered with single-hair brushes and stone-ground mineral pigments in the Kishangarh manner.'],
 ['art-005','Rath Yatra of Jagannath','ar-05','Pattachitra','Natural colours on treated cloth',92000,91,61,2024,'/media/demo/art-005-rath-yatra-jagannath.webp',true,'approved','The great chariot festival of Puri, with caparisoned elephants and devotees, framed by dense floral borders.'],
 ['art-006','Tarpa Dance at Harvest','ar-06','Warli','Rice paste on mud-treated canvas',36000,91,61,2024,'/media/demo/art-006-tarpa-dance-harvest.webp',false,'approved','Villagers spiral around the tarpa player in an unbroken chain, celebrating the harvest beside their huts and trees.'],
 ['art-007','Tree of Every Bird','ar-07','Gond','Acrylic on canvas',68000,76,107,2024,'/media/demo/art-007-tree-every-bird.webp',true,'approved','A great tree shelters birds of every colour and a watchful deer — a Gond meditation on the forest as home.'],
 ['art-008','The Lamp at Twilight','ar-08','Bengal School','Watercolour wash on paper',145000,46,66,2022,'/media/demo/art-008-lamp-twilight.webp',true,'approved','A woman sets a lamp afloat on the river as day fades — luminous, layered wash in the Santiniketan tradition.'],
 ['art-009','Kalpavriksha with Peacocks','ar-09','Kalamkari','Vegetable dyes on cotton',58000,92,137,2023,'/media/demo/art-009-kalpavriksha-peacocks.webp',false,'approved','The wish-fulfilling tree, flanked by dancing peacocks, drawn freehand with a kalam and dyed in seventeen stages.'],
 ['art-010','Dawn at Dashashwamedh','ar-10','Contemporary','Oil on canvas',210000,122,91,2025,'/media/demo/art-010-dawn-dashashwamedh.webp',true,'approved','Saffron light breaks over the ghats of Banaras, boats gathering for the morning aarti. Heavy impasto, palette knife and brush.'],
 ['art-011','Raas Leela in the Garden of Vrindavan','ar-04','Rajput Miniature','Mineral pigments on wasli paper',485000,38,52,2022,'/media/demo/art-011-raas-leela-vrindavan.webp',true,'approved','Krishna dances with the gopis under a monsoon sky, peacocks crying from the trees — a Ragamala-inspired masterwork with a stormy indigo ground.'],
 ['art-012','Gopas of the Sacred Grove','ar-02','Pichwai','Natural pigments on cloth',295000,137,91,2022,'/media/demo/art-012-gopas-sacred-grove.webp',false,'approved','Krishna and the cowherds wander through a dense grove of mango and kadamba trees, the deer and cattle unafraid.'],
 ['art-013','Nayika Beneath the Kadamba','ar-04','Rajput Miniature','Mineral pigments on wasli paper',128000,28,38,2023,'/media/demo/art-013-nayika-kadamba.webp',false,'approved','A heroine waits for her beloved beneath a blossoming tree beside a lotus pond — longing rendered in rose and green.'],
 ['art-014','Ragini Todi','ar-04','Rajput Miniature','Gouache & gold on paper',175000,30,40,2021,'/media/demo/art-014-ragini-todi.webp',false,'approved','The melody Todi personified: a lady plays the veena and charms the deer of the forest. A classic Ragamala subject.'],
 ['art-015','Govardhan Pastures','ar-02','Pichwai','Natural pigments on cloth',1150000,183,122,2021,'/media/demo/art-015-govardhan-pastures.webp',true,'approved','A monumental Pichwai of Krishna among the herds of Govardhan, under a sky of celestial musicians. The largest work in this season\'s collection.'],
 ['art-016','Fish of the Kosi (Study)','ar-01','Madhubani','Natural pigments on handmade paper',18000,30,40,2025,'/media/demo/art-016-fish-kosi-study.webp',false,'approved','A smaller study for the Matsya Yugal series, ideal for a first collection.'],
 ['art-017','Little Krishna (Miniature Panel)','ar-03','Tanjore','Gold foil & gemstones on wood',72000,30,38,2025,'/media/demo/art-017-little-krishna-panel.webp',false,'approved','A compact Tanjore panel for a puja room or study, with real 22-carat gold foil.'],
 ['art-018','Harvest Circle II','ar-06','Warli','Rice paste on mud-treated canvas',24000,61,46,2025,'/media/demo/art-018-harvest-circle-ii.webp',false,'approved','A second, intimate variation of the tarpa dance, painted on a single evening.'],
 ['art-019','Forest Spirit Tree','ar-07','Gond','Ink & acrylic on paper',32000,38,56,2025,'/media/demo/art-019-forest-spirit-tree.webp',false,'approved',"A study in black and white dotwork, later coloured in Kamla's signature palette."],
 ['art-020','River Prayer','ar-08','Bengal School','Watercolour wash on paper',88000,36,51,2024,'/media/demo/art-020-river-prayer.webp',false,'approved','A quieter companion to The Lamp at Twilight, in deepening blues.'],
 ['art-021','Peacock Kalamkari Panel','ar-09','Kalamkari','Vegetable dyes on cotton',26000,46,61,2025,'/media/demo/art-021-peacock-kalamkari-panel.webp',false,'approved','A smaller Kalamkari panel with paired peacocks, suitable for framing.'],
 ['art-022','Ghats in Monsoon','ar-10','Contemporary','Oil on canvas',135000,91,61,2025,'/media/demo/art-022-ghats-monsoon.webp',false,'approved','Grey monsoon light on the steps of Banaras, the river swollen and the boats tied up.'],
 ['art-023',"Krishna's Chariot (Panel)",'ar-05','Pattachitra','Natural colours on treated cloth',42000,61,46,2025,'/media/demo/art-023-krishna-chariot-panel.webp',false,'approved','A detail panel from the Rath Yatra series.'],
 ['art-024','Ras Mandal Study','ar-04','Rajput Miniature','Mineral pigments on wasli paper',64000,20,28,2025,'/media/demo/art-024-ras-mandal-study.webp',false,'approved','A miniature study of the circular dance.'],
 ['art-101','Migrations in White','ar-11','Contemporary','Acrylic on canvas',95000,122,122,2025,'/media/demo/art-101-migrations-white.webp',false,'pending','Warli figures dissolve into the grid of a city, a meditation on leaving home.'],
 ['art-102','Kite Festival at Chowk','ar-12','Mughal Miniature','Mineral pigments & gold on wasli',155000,30,41,2025,'/media/demo/art-102-kite-festival-chowk.webp',false,'pending','Nawabs and children fly kites above the old Lucknow chowk on Jamghat.'],
 ['art-103','Twin Fish, Night Version','ar-01','Madhubani','Natural pigments on handmade paper',52000,56,76,2025,'/media/demo/art-103-twin-fish-night.webp',false,'pending','The twin fish rendered on a deep indigo ground.'],
];

export const developmentDemoArtists=[
 ['ar-01','Sunita Jha','Madhubani, Bihar','A third-generation Mithila painter from Jitwarpur, Sunita works with bamboo nib pens and pigments she grinds herself from turmeric, indigo and lamp soot. Her fish-and-lotus compositions are drawn in the kachni double-line tradition taught by her grandmother.','approved'],
 ['ar-02','Rameshwar Soni','Nathdwara, Rajasthan','Rameshwar trained for twelve years in the Nathdwara haveli workshops. His Pichwai cloths honour Shrinathji through seasonal festivals, lotus ponds and sacred cows, finished with 24-carat gold leaf.','approved'],
 ['ar-03','Lakshmi Narayanan','Thanjavur, Tamil Nadu','Lakshmi builds every Tanjore panel by hand on seasoned jackfruit wood, following the Maratha-period court style of her family workshop.','approved'],
 ['ar-04','Vikram Singh Rathore','Jaipur, Rajasthan','Vikram paints with single-squirrel-hair brushes on burnished wasli paper. His miniatures revisit the Ragamala and courtly romances of the Mewar and Kishangarh schools.','approved'],
 ['ar-05','Bijay Mohapatra','Raghurajpur, Odisha','From the heritage crafts village of Raghurajpur, Bijay paints the Jagannath legends on tamarind-seed-treated cloth using traditional pigments.','approved'],
 ['ar-06','Mangal Dhodi','Dahanu, Maharashtra','Mangal belongs to the Warli community of the Sahyadri foothills. His rice-paste paintings keep the geometry of village wall art alive on canvas.','approved'],
 ['ar-07','Kamla Uikey','Bhopal, Madhya Pradesh',"Kamla's Gond trees teem with birds, deer and spirits rendered in dots and dashes, a visual language of Pardhan Gond forest stories.",'approved'],
 ['ar-08','Arundhati Sen','Kolkata, West Bengal','A graduate of Kala Bhavana, Santiniketan, Arundhati works in luminous layers of transparent watercolour wash.','approved'],
 ['ar-09','Padma Reddy','Srikalahasti, Andhra Pradesh','Padma draws with a tamarind-twig kalam and dyes her cotton in seventeen stages using myrobalan, madder and indigo.','approved'],
 ['ar-10','Aarav Mehta','Varanasi, Uttar Pradesh','Aarav paints the ghats of Banaras at first light in thick impasto oils, bridging devotional colour with a contemporary painterly hand.','approved'],
 ['ar-11','Meera Kulkarni','Pune, Maharashtra','Meera reinterprets Warli motifs in large abstract acrylics, exploring urban migration.','pending'],
 ['ar-12','Faizan Qureshi','Lucknow, Uttar Pradesh','Faizan is reviving the Awadhi miniature style with mineral pigments and fine gold detailing.','pending'],
] as const;

const styles:Record<string,string[]>={Madhubani:['Folk & Tribal'],Pichwai:['Traditional Indian'],Tanjore:['Traditional Indian'],'Rajput Miniature':['Miniature'],Pattachitra:['Traditional Indian'],Warli:['Folk & Tribal'],Gond:['Folk & Tribal'],'Bengal School':['Modern Indian'],Kalamkari:['Traditional Indian'],Contemporary:['Contemporary'],'Mughal Miniature':['Miniature']};
const subjects:Record<string,string[]>={Madhubani:['Nature','Culture'],Pichwai:['Spiritual','Mythology'],Tanjore:['Spiritual','Mythology'],'Rajput Miniature':['People','Heritage'],Pattachitra:['Festivals','Mythology'],Warli:['Village','Culture'],Gond:['Nature','Wildlife'],'Bengal School':['Figurative','Spiritual'],Kalamkari:['Botanical','Birds'],Contemporary:['Landscape','Culture'],'Mughal Miniature':['People','Heritage']};
const generatedMedia=new Map(demoAiGenerationRegister.map(item=>[item.id,item]));
const artistNames=new Map<string,string>(developmentDemoArtists.map(item=>[item[0],item[1]]));

export const developmentDemoArtworks:CatalogueArtwork[]=seedArtworks.map((item,index)=>{
 const [id,title,artistId,artform,medium,price,width,height,year,image,featured,reviewStatus,description]=item;
 const generated=generatedMedia.get(id);
 return {id,title,artistId,artist:artistNames.get(artistId)||'Fictional demonstration artist',form:'Original demonstration painting',medium,size:`${width} × ${height} cm`,price:price*100,description,imageUrls:[image],imageAlt:`${title}, AI-labelled demonstration artwork`,status:'published',year:String(year),category:'painting',subjects:subjects[artform]||['Culture'],artforms:[artform],styles:styles[artform]||['Traditional Indian'],featured,createdAt:new Date(Date.UTC(2026,10,30-index)).toISOString(),isDemo:true,reviewStatus,rightsLabel:generated?'Original AI-generated demonstration artwork · OpenAI built-in ImageGen':'Unregistered demonstration artwork'};
});

export const publishedDevelopmentDemoArtworks=developmentDemoArtworks.filter(item=>item.reviewStatus==='approved');
