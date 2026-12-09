/** Models live outside the repo; set NEXT_PUBLIC_MODELS_URL to their host in production. */
const MODELS = process.env.NEXT_PUBLIC_MODELS_URL ?? "/models";

export type Member = { id: string; name: string; tagline: string; line: string; url: string };

export const roster: Member[] = [
  { id: "vijay", name: "Thalapathy", tagline: "Here to keep you hydrated, nanba", line: "Nanba, time for some water!", url: `${MODELS}/thalapathy.glb` },
  { id: "modi", name: "Mitraman", tagline: "Mitron, hydration is national duty", line: "Mitron, time for a glass of water!", url: `${MODELS}/modi.glb` },
  { id: "rahul", name: "Yatra Boy", tagline: "Iss side se paani daalo, uss side se energy niklegi", line: "Coconut juice nahi mila? Koi baat nahi, paani piyo!", url: `${MODELS}/rahul.glb` },
  { id: "yash", name: "Rocky Bhai", tagline: "Powerful people drink water", line: "Salaam Rocky Bhai! Ab ek glass paani piyo.", url: `${MODELS}/yash.glb` },
  { id: "virat", name: "King Kohli", tagline: "Ee sala cup namde, ee sala neeru namde", line: "Ee sala cup namde! Ee glass kooda namde, drink up!", url: `${MODELS}/virat.glb` },
  { id: "dhoni", name: "Thala", tagline: "Captain Cool stays hydrated", line: "Thala for a reason… drink 7 glasses today!", url: `${MODELS}/dhoni.glb` },
  { id: "bachan", name: "Big B", tagline: "Deviyon aur sajjanon, paani peejiye", line: "Aapka agla sawaal… kya aapne paani piya? Lock kiya jaaye?", url: `${MODELS}/bachan.glb` },
  { id: "cr7", name: "CR7", tagline: "Agua! Not Coca-Cola", line: "Agua! Move that Coke aside, drink water!", url: `${MODELS}/cr7.glb` },
  { id: "khan", name: "King Khan", tagline: "Naam toh suna hoga… Hydration", line: "Paani piyo… Picture abhi baaki hai, mere dost!", url: `${MODELS}/khan.glb` },
];
