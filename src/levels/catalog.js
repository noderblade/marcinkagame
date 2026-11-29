const libraryMaxHearts = 5;
function createChapters() {
  return [
    {
      name: t("spring.name"),
      icon: "spring",
      goal: 8,
      types: ["apple", "pear", "plum"],
      interval: 2.25,
      base: 54,
      acc: 55,
      hint: t("spring.hint"),
      intro: t("spring.intro")
    },
    {
      name: t("summer.name"),
      icon: "summer",
      goal: 10,
      types: ["cherry", "apricot", "pear", "cherry", "apple"],
      interval: 2.06,
      base: 63,
      acc: 61,
      hint: t("summer.hint"),
      intro: t("summer.intro")
    },
    {
      name: t("autumn.name"),
      icon: "autumn",
      goal: 12,
      types: ["plum", "pear", "apple", "apricot"],
      interval: 1.96,
      base: 60,
      acc: 62,
      hint: t("autumn.hint"),
      intro: t("autumn.intro")
    },
    {
      name: t("winter.name"),
      icon: "winter",
      goal: 14,
      goalText: t("winter.goal"),
      label: t("winter.label"),
      types: ["ice", "ice", "bluecap", "ice", "icicle", "ice", "ice", "bluecap", "icicle", "ice"],
      interval: 1.96,
      base: 61,
      acc: 63,
      hint: t("winter.hint"),
      intro: t("winter.intro")
    },
    {
      name: t("newyear.name"),
      icon: "rocket",
      goal: 10,
      goalText: t("newyear.goal"),
      label: t("newyear.label"),
      types: ["rocket", "bomb", "rocket", "rocket", "bomb", "rocket", "bomb"],
      interval: 1.83,
      base: 67,
      acc: 63,
      hint: t("newyear.hint"),
      intro: t("newyear.intro")
    },
    {
      name: t("birthday.name"),
      icon: "teddy",
      goal: 10,
      goalText: t("birthday.goal"),
      label: t("birthday.label"),
      types: ["gift", "teddy", "giftViolet", "teddy", "gift"],
      interval: 2.35,
      base: 52,
      acc: 53,
      hint: t("birthday.hint"),
      intro: t("birthday.intro")
    },
    {
      name: t("halloween.name"),
      icon: "pumpkin",
      goal: 12,
      goalText: t("halloween.goal"),
      label: t("halloween.label"),
      types: ["pumpkin", "spider", "pumpkin", "pumpkin", "spider", "pumpkin", "spider"],
      interval: 1.75,
      base: 64,
      acc: 58,
      hint: t("halloween.hint"),
      intro: t("halloween.intro")
    },
    {
      name: t("christmas.name"),
      icon: "bauble",
      goal: 12,
      goalText: t("christmas.goal"),
      label: t("christmas.label"),
      types: [
        "bauble",
        "gift",
        "wishstar",
        "giftViolet",
        "bauble",
        "bauble",
        "gift",
        "wishstar",
        "bauble",
        "giftViolet"
      ],
      interval: 1.99,
      base: 61,
      acc: 56,
      hint: t("christmas.hint"),
      intro: t("christmas.intro")
    },
    {
      name: t("rain.name"),
      icon: "walnut",
      goal: 12,
      goalText: t("rain.goal"),
      label: t("rain.label"),
      types: [
        "walnut",
        "leafAmber",
        "walnut",
        "walnut",
        "leafGreen",
        "walnut",
        "leafAmber",
        "walnut",
        "walnut",
        "leafGreen",
        "walnut"
      ],
      interval: 1.69,
      base: 67,
      acc: 60,
      hint: t("rain.hint"),
      intro: t("rain.intro")
    },
    {
      name: t("castle.name"),
      icon: "capViolet",
      duration: 60,
      label: t("castle.label"),
      goalText: t("castle.goal"),
      types: ["capRuby", "capTeal", "capViolet", "capAmber", "capJade", "capRose"],
      hint: t("castle.hint"),
      intro: t("castle.intro")
    },
    {
      name: t("letters.name"),
      icon: "lit00",
      goal: alphabets[language].length,
      goalText: t("letters.goal"),
      label: t("letters.label"),
      types: ["letter"],
      interval: 2.27,
      base: 53,
      acc: 52,
      hint: t("letters.hint"),
      intro: t("letters.intro")
    },
    {
      name: t("lab.name"),
      icon: "digit7",
      goal: 10,
      goalText: t("lab.goal"),
      label: t("lab.label"),
      types: ["digit"],
      base: 72,
      acc: 76,
      hint: t("lab.hint"),
      intro: t("lab.intro")
    },
    {
      name: t("garden.name"),
      icon: "gardenSapling",
      goal: 20,
      goalText: t("garden.goal"),
      label: t("garden.label"),
      hint: t("garden.hint"),
      intro: t("garden.intro")
    },
    {
      name: t("library.name"), icon: "book", goalText: t("library.goal", { count: libraryMaxHearts }),
      label: t("library.label"), types: ["digit"], base: 65, acc: 66,
      hint: t("library.hint"), intro: t("library.intro")
    }
  ];
}
let chapters = createChapters();
