/* بيانات المنيو التجريبي — أصناف وأسعار على سبيل المثال */
window.MENU = {
  restaurant: {
    name: "مطعم وكشري أبو طارق",
    tagline: "كشري ومشويات وأكل بيتي",
    area: "وسط البلد · القاهرة",
    hours: "يومياً ١٠ ص – ٢ ص",
    phone: "201501605174",
    currency: "ج.م"
  },
  categories: [
    { id: "fatar", name: "فطار" },
    { id: "koshari", name: "كشري" },
    { id: "sandwiches", name: "ساندويتشات" },
    { id: "grill", name: "مشويات" },
    { id: "home", name: "أكل بيتي" },
    { id: "sweets", name: "حلويات" },
    { id: "drinks", name: "مشروبات" }
  ],
  dishes: [
    { id: "ful", cat: "fatar", name: "فول مدمس بالزيت الحار", price: 35, img: "ful", tag: "نباتي",
      desc: "فول بلدي بالزيت الحار والليمون، ومعاه عيش بلدي سخن." },
    { id: "taameya", cat: "fatar", name: "طعمية (٦ قطع)", price: 25, img: "taameya", tag: "نباتي",
      desc: "مقرمشة من برّه وطرية من جوّه، بتقدم مع طحينة وخضار." },

    { id: "koshari", cat: "koshari", name: "كشري وسط", price: 55, img: "koshari", tag: "الأكثر طلباً",
      desc: "رز وعدس ومكرونة بالصلصة والدقة، ومعاه بصل مقرمش." },
    { id: "koshari-big", cat: "koshari", name: "كشري كبير", price: 70, img: "koshari-big", tag: "نباتي",
      desc: "نفس الطبق بكمية أكبر، للجعان اللي مش هيقف عند حد." },

    { id: "hawawshi", cat: "sandwiches", name: "حواوشي", price: 75, img: "hawawshi",
      desc: "لحمة مفرومة متتبلة جوه عيش بلدي، متخبز على الحجر." },
    { id: "shawarma", cat: "sandwiches", name: "شاورما فراخ", price: 90, img: "shawarma",
      desc: "فراخ متتبلة على السيخ، مع ثومية ومخلل في عيش صاج." },

    { id: "kebab", cat: "grill", name: "كباب مشوي", price: 220, img: "kebab", tag: "الأكثر طلباً",
      desc: "لحمة ضاني مفرومة على الفحم، مع أرز وسلطة." },
    { id: "kofta", cat: "grill", name: "كفتة مشوية", price: 185, img: "kofta",
      desc: "كفتة متتبلة بالبقدونس والبصل، على الفحم مباشرة." },
    { id: "shish", cat: "grill", name: "شيش طاووق", price: 175, img: "shish",
      desc: "قطع فراخ متتبلة بالزبادي والليمون، مشوية على السيخ." },
    { id: "chicken", cat: "grill", name: "فراخ مشوية (نص)", price: 160, img: "chicken",
      desc: "نص فرخة متتبلة ومشوية، ومعاها بطاطس مقلية." },

    { id: "molokhia", cat: "home", name: "ملوخية بالفراخ", price: 120, img: "molokhia",
      desc: "ملوخية بلدي بالثوم والكزبرة، ومعاها رز أبيض." },
    { id: "warak", cat: "home", name: "محشي ورق عنب", price: 95, img: "warak", tag: "نباتي",
      desc: "ورق عنب محشي رز وبهارات، متسوي على البخار." },
    { id: "bamia", cat: "home", name: "بامية باللحمة", price: 130, img: "bamia",
      desc: "بامية في صلصة طماطم بالثوم، مع قطع لحمة طرية." },
    { id: "feteer", cat: "home", name: "فطير مشلتت باللحمة", price: 140, img: "feteer",
      desc: "طبقات فطير بالسمن البلدي، محشية لحمة مفرومة." },

    { id: "omali", cat: "sweets", name: "أم علي", price: 65, img: "omali", tag: "الأكثر طلباً",
      desc: "أم علي بالسمن واللبن والمكسرات، طالعة من الفرن سخنة." },
    { id: "kunafa", cat: "sweets", name: "كنافة بالكريمة", price: 70, img: "kunafa",
      desc: "كنافة ناعمة بالكريمة والقشطة، مع شربات خفيف." },
    { id: "roz-b-laban", cat: "sweets", name: "رز بلبن", price: 40, img: "roz-b-laban",
      desc: "رز بلبن بالقشطة، بيتقدم بارد على طول." },

    { id: "asab", cat: "drinks", name: "عصير قصب", price: 25, img: "asab",
      desc: "قصب طازة معصور في المحل، بيتقدم بارد." },
    { id: "lemon-mint", cat: "drinks", name: "ليمون بالنعناع", price: 25, img: "lemon-mint",
      desc: "ليمون طازة مع نعناع ومياه ساقعة." },
    { id: "tea", cat: "drinks", name: "شاي بالنعناع", price: 15, img: "tea",
      desc: "شاي كشري بالنعناع الطازة، في كباية زجاج." },
    { id: "coffee", cat: "drinks", name: "قهوة تركي", price: 25, img: "coffee",
      desc: "قهوة تركي على الرملة، مظبوطة أو زيادة." }
  ]
};
