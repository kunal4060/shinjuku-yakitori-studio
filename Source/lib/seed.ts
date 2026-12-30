/* Sample prices in rupees. Gung items follow the published Balewadi menu,
   pages 2, 9, 11 and 16. See SOURCES.md. Keep the sample flag until reviewed.
   Each entry is [id, name, description, price, vegetarian]. Keep ids stable. */
const menu: Array<{
  name: string; japanese: string; photo: string; alt: string;
  dishes: [string, string, string, number, boolean][];
}> = [
  {
    name: 'Yakitori', japanese: '焼き鳥', photo: 'yakitori',
    alt: 'Glazed skewers over the charcoal grill',
    dishes: [
      ['negima', 'Negima', 'Chicken thigh and spring onion with tare glaze or sea salt.', 349, false],
      ['tsukune', 'Tsukune', 'Minced chicken meatballs with tare and an egg yolk dip.', 379, false],
      ['tebasaki', 'Tebasaki', 'Charcoal-grilled chicken wings dusted with shichimi.', 329, false],
      ['butabara', 'Butabara', 'Pork belly skewers with cracked black pepper.', 399, false],
      ['shiitake', 'Shiitake & Shishito', 'Grilled shiitake mushrooms and blistered shishito peppers.', 279, true],
      ['mori', 'Yakitori Mori (8 pc)', 'A selection of eight skewers from the grill.', 899, false]
    ]
  },
  {
    name: 'Sushi', japanese: '寿司', photo: 'sushi',
    alt: 'Assorted nigiri served on a slate with pickled ginger',
    dishes: [
      ['salmon', 'Salmon Nigiri (4 pc)', 'Salmon on seasoned rice with a little wasabi.', 549, false],
      ['tuna', 'Tuna Nigiri (4 pc)', 'Tuna brushed with nikiri soy over sushi rice.', 599, false],
      ['apple', 'Apple Crunch Roll', 'A creamy sushi roll with slices of crisp apple.', 499, true],
      ['california', 'California Roll (8 pc)', 'Crab stick, avocado, cucumber and tobiko.', 529, false],
      ['maki', 'Veg Maki Platter', 'Avocado, cucumber and pickled radish rolls.', 429, true],
      ['sashimi', "Chef's Sashimi Mori", 'Thick slices of assorted sashimi served on ice.', 899, false]
    ]
  },
  {
    name: 'Mains', japanese: '主菜', photo: 'ramen',
    alt: 'A bowl of tonkotsu ramen with pork, egg and spring onion',
    dishes: [
      ['tonkotsu', 'Tonkotsu Ramen', 'Pork broth, chashu, marinated egg, nori and spring onion.', 549, false],
      ['katsu', 'Chicken Katsu Curry', 'Panko-crusted chicken cutlet with Japanese curry and rice.', 499, false],
      ['teriyaki', 'Teriyaki Chicken Don', 'Grilled teriyaki chicken over steamed rice.', 449, false],
      ['yasai', 'Veg Yasai Ramen', 'Miso vegetable broth, tofu, sweetcorn, greens and chilli oil.', 429, true],
    ]
  },
  {
    name: 'Bento', japanese: '弁当', photo: 'bento',
    alt: 'Two bento boxes with tempura, salads, rice and sushi',
    dishes: [
      ['ybento', 'Yakitori Bento', 'Skewers, rice, rolled omelette, pickles and miso soup.', 649, false],
      ['sbento', 'Salmon Bento', 'Grilled salmon, rice, greens, pickles and miso soup.', 749, false],
      ['vbento', 'Veg Bento', 'Vegetable tempura, tofu, rice, salads and miso soup.', 549, true],
      ['kbento', 'Korean Bento', 'Bulgogi, kimchi, rice and three banchan from Gung The Palace.', 699, false]
    ]
  },
  {
    name: 'Korean', japanese: '韓国料理', photo: 'korean',
    alt: 'A Korean main dish with banchan from Gung The Palace',
    dishes: [
      ['bibimbap', 'Bibimbap', 'Steamed rice topped with vegetables, egg and gochujang. Mix it all together before eating.', 800, false],
      ['kimchi', 'Kimchi Jjigae', 'A tangy, warming stew made with fermented kimchi.', 900, false],
      ['kimchi-jeon', 'Kimchi Jeon (Veg)', 'A crisp kimchi pancake. Request the vegetarian preparation without egg, meat or seafood.', 800, true],
      ['samgyub', 'Sam-Gyub-Sal (150 g)', 'Slices of pork belly for Korean barbecue.', 1300, false],
      ['dak-galbi', 'Yang-Nyeom Dak Galbi (300 g)', 'Marinated chicken for the barbecue.', 1800, false],
      ['japchae', 'Japchae (Veg)', 'Stir-fried glass noodles. Ask for the vegetarian version without egg, meat or seafood.', 1100, true],
      ['dak-deopbap', 'Dak Bulgogi Deopbap', 'Marinated chicken on a bed of steamed rice.', 900, false],
      ['pa-jeon', 'Pa Jeon (Veg)', 'Spring onion pancake. Ask for the batter without egg and the vegetarian filling.', 1000, true],
      ['sundubu', 'Sundubu Jjigae', 'Korean stew with soft tofu in a savoury broth.', 900, false],
      ['ojingeo', 'Ojingeo Deopbap', 'Spicy stir-fried squid over steamed rice.', 1000, false],
      ['dubu', 'Dubu Kimchi (Veg)', 'Tofu with fried kimchi. Ask for the version without egg, meat or seafood.', 1000, true],
      ['kimchi-rice', 'Kimchi Bokkeumbap', 'Fried rice with kimchi and chicken.', 800, false]
    ]
  },
  {
    name: 'Drinks', japanese: '飲み物', photo: 'booths',
    alt: 'Wooden tables beneath red and white lanterns',
    dishes: [
      ['yuzu', 'Yuzu Cooler', 'Sparkling yuzu citrus with a shiso leaf.', 199, true],
      ['matcha', 'Matcha Latte (Iced)', 'Ceremonial matcha whisked with milk over ice.', 249, true],
      ['ramune', 'Ramune Soda', 'Japanese soda in a glass bottle with a marble stopper.', 179, true],
      ['hojicha', 'Cold Brew Hojicha', 'Slow-steeped roasted green tea, served cold.', 199, true],
      ['mojito', 'Virgin Mojito', 'Fresh mint, lime and soda.', 219, true],
      ['sencha', 'Japanese Green Tea', 'Hot sencha served in a cast-iron pot.', 149, true]
    ]
  }
];


export interface Dish {
  id:string; name:string; description:string; price:number; veg:boolean; group:string;
  featured:boolean; photo:string; status:'available'|'sold'|'hidden';
}
export interface Catalog {
  version:number; sample:boolean; items:Dish[]; publishedAt:string;
}
export const groups=menu.map(({name,japanese,photo,alt})=>({name,japanese,photo,alt}));
export const initialMenu:Catalog={
  version:0,sample:true,publishedAt:'',
  items:menu.flatMap(group=>group.dishes.map(([id,name,description,price,veg]):Dish=>
    ({id,name,description,price,veg,group:group.name,status:'available',featured:false,photo:''})))
};
