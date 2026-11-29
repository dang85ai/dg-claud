// Home is white; away is red. Keep every gallery, request and player card aligned.
export const matchKits = {
  home: {
    title: "Home Match Kit",
    detail: "White jersey · Black shorts · White socks",
    requestDescription: "White jersey, black shorts and white socks",
    description: "Our white home strip with black accents and the Caledon United team crest.",
    image: "/kit/home-white-match-kit-2026.webp",
    jerseyArtwork: "/roster/white-jersey-2026.webp",
    alt: "Caledon United FC 2018 Girls home kit: white jersey, black shorts and white socks, with front and back views.",
    accent: "#E5E7EB"
  },
  away: {
    title: "Away Match Kit",
    detail: "Red jersey · Black shorts · Red socks",
    requestDescription: "Red jersey, black shorts and red socks",
    description: "Our red away strip with black detailing and the Caledon United team crest.",
    image: "/kit/away-red-match-kit-2026.webp",
    jerseyArtwork: "/roster/red-jersey-2026.webp",
    alt: "Caledon United FC 2018 Girls away kit: red jersey, black shorts and red socks, with front and back views.",
    accent: "#D71930"
  }
} as const;

export const goalkeeperKit = {
  jerseyArtwork: "/roster/goalkeeper-jersey-2026.webp",
  accent: "#C6F400"
} as const;

export function isGoalkeeper(position: string | null | undefined) {
  return /^(gk|goalkeeper|goalie|goaly)$/i.test((position || "").replace(/[\s_-]+/g, ""));
}

export function playerKit(position: string | null | undefined, kit: keyof typeof matchKits) {
  return isGoalkeeper(position) ? goalkeeperKit : matchKits[kit];
}
