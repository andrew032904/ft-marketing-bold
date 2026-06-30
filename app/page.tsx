import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { SocialProof } from "@/components/social-proof";
import { Showcase } from "@/components/showcase";
import { Services } from "@/components/services";
import { Why } from "@/components/why";
import { Process } from "@/components/process";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <SocialProof />
        <Showcase />
        <Services />
        <Why />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
