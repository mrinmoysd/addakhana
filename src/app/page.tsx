import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import About from "@/components/landing/About";
import Menu from "@/components/landing/Menu";
import FindUs from "@/components/landing/FindUs";
import Reviews from "@/components/landing/Reviews";
import Footer from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Menu />
        <FindUs />
        <Reviews />
      </main>
      <Footer />
    </>
  );
}
