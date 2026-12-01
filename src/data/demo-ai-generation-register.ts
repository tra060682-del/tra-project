export type DemoAiGenerationRecord={
  id:string;
  title:string;
  master:string;
  optimized:string;
  orientation:'portrait'|'landscape'|'square';
  generatedWith:'OpenAI built-in ImageGen';
};

export const demoAiGenerationRegister:DemoAiGenerationRecord[]=([
 ['art-001','Matsya Yugal — The Twin Fish','art-001-matsya-yugal.png','art-001-matsya-yugal.webp','portrait'],
 ['art-002','Kamdhenu at the Lotus Pond','art-002-kamdhenu-lotus-pond.png','art-002-kamdhenu-lotus-pond.webp','landscape'],
 ['art-003','Navaneeta Krishna','art-003-navaneeta-krishna.png','art-003-navaneeta-krishna.webp','portrait'],
 ['art-004','Evening on the Palace Terrace','art-004-evening-palace-terrace.png','art-004-evening-palace-terrace.webp','portrait'],
 ['art-005','Rath Yatra of Jagannath','art-005-rath-yatra-jagannath.png','art-005-rath-yatra-jagannath.webp','landscape'],
 ['art-006','Tarpa Dance at Harvest','art-006-tarpa-dance-harvest.png','art-006-tarpa-dance-harvest.webp','landscape'],
 ['art-007','Tree of Every Bird','art-007-tree-every-bird.png','art-007-tree-every-bird.webp','portrait'],
 ['art-008','The Lamp at Twilight','art-008-lamp-twilight.png','art-008-lamp-twilight.webp','portrait'],
 ['art-009','Kalpavriksha with Peacocks','art-009-kalpavriksha-peacocks.png','art-009-kalpavriksha-peacocks.webp','portrait'],
 ['art-010','Dawn at Dashashwamedh','art-010-dawn-dashashwamedh.png','art-010-dawn-dashashwamedh.webp','landscape'],
 ['art-011','Raas Leela in the Garden of Vrindavan','art-011-raas-leela-vrindavan.png','art-011-raas-leela-vrindavan.webp','portrait'],
 ['art-012','Gopas of the Sacred Grove','art-012-gopas-sacred-grove.png','art-012-gopas-sacred-grove.webp','landscape'],
 ['art-013','Nayika Beneath the Kadamba','art-013-nayika-kadamba.png','art-013-nayika-kadamba.webp','portrait'],
 ['art-014','Ragini Todi','art-014-ragini-todi.png','art-014-ragini-todi.webp','portrait'],
 ['art-015','Govardhan Pastures','art-015-govardhan-pastures.png','art-015-govardhan-pastures.webp','landscape'],
 ['art-016','Fish of the Kosi (Study)','art-016-fish-kosi-study.png','art-016-fish-kosi-study.webp','portrait'],
 ['art-017','Little Krishna (Miniature Panel)','art-017-little-krishna-panel.png','art-017-little-krishna-panel.webp','portrait'],
 ['art-018','Harvest Circle II','art-018-harvest-circle-ii.png','art-018-harvest-circle-ii.webp','landscape'],
 ['art-019','Forest Spirit Tree','art-019-forest-spirit-tree.png','art-019-forest-spirit-tree.webp','portrait'],
 ['art-020','River Prayer','art-020-river-prayer.png','art-020-river-prayer.webp','portrait'],
 ['art-021','Peacock Kalamkari Panel','art-021-peacock-kalamkari-panel.png','art-021-peacock-kalamkari-panel.webp','portrait'],
 ['art-022','Ghats in Monsoon','art-022-ghats-monsoon.png','art-022-ghats-monsoon.webp','landscape'],
 ['art-023',"Krishna's Chariot (Panel)",'art-023-krishna-chariot-panel.png','art-023-krishna-chariot-panel.webp','landscape'],
 ['art-024','Ras Mandal Study','art-024-ras-mandal-study.png','art-024-ras-mandal-study.webp','portrait'],
 ['art-101','Migrations in White','art-101-migrations-white.png','art-101-migrations-white.webp','square'],
 ['art-102','Kite Festival at Chowk','art-102-kite-festival-chowk.png','art-102-kite-festival-chowk.webp','portrait'],
 ['art-103','Twin Fish, Night Version','art-103-twin-fish-night.png','art-103-twin-fish-night.webp','portrait'],
] as const).map(([id,title,master,optimized,orientation])=>({id,title,master,optimized,orientation,generatedWith:'OpenAI built-in ImageGen'}));
