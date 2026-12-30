import { Header } from "@/features/landing/components/header";
import { Hero } from "@/features/landing/components/hero";
import { Services } from "@/features/landing/components/services";
import { HowItWorks } from "@/features/landing/components/how-it-works";
import { Providers } from "@/features/landing/components/providers";
import { Pricing } from "@/features/landing/components/pricing";
import { Closing } from "@/features/landing/components/closing";
import { Footer } from "@/features/landing/components/footer";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Header />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <Services />
        <HowItWorks />
        <Providers />
        <Pricing />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
