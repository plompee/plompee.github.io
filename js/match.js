// Job match: finds skill names in an advert and compares them with the CV. Runs in the browser.
import { skills, gaps } from "./content.js?v=13";

export function matchAdvert(text) {
  const got = skills.filter((s) => s.re.test(text));
  const miss = gaps.filter(([, re]) => re.test(text)).map(([name]) => name);
  return { got, miss };
}
export function summary({ got, miss }) {
  return [`Dima Livak: ${got.length} of ${got.length + miss.length} skills named in the advert are on the CV.`, "",
    ...got.map((s) => `- ${s.name}: ${s.proof}`), ...(miss.length ? ["", `Not on the CV yet: ${miss.join(", ")}`] : []), "", "https://plompee.github.io/"].join("\n");
}
