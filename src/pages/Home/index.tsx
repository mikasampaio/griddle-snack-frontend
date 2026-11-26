import { Header } from "../../components/layout/Header";
import { Deals } from "../../components/sections/Deals";
import { Footer } from "../../components/sections/Footer";
import { GetInTouch } from "../../components/sections/GetInTouch";
import { Hero } from "../../components/sections/Hero";
import { Marquee } from "../../components/sections/Marquee";
import { Menu } from "../../components/sections/Menu";
import { Sobre } from "../../components/sections/Sobre";
import { Story } from "../../components/sections/Story";

// Landing completa (Figma node 37:955), na ordem do design.
export default function Home() {
  return (
    <div className="relative">
      <Header />
      <main>
        <Hero />
        <Sobre />
        <Menu />
        <Marquee />
        <Story />
        <GetInTouch />
        <Deals />
      </main>
      <Footer />
    </div>
  );
}
