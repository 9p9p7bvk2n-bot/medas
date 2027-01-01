import { Forum, Golos_Text } from "next/font/google";

const forum = Forum({ variable: "--font-forum", weight: "400", subsets: ["latin", "cyrillic"] });
const golos = Golos_Text({ variable: "--font-golos", subsets: ["latin", "cyrillic"] });

export const fonts = `${forum.variable} ${golos.variable} antialiased`;
