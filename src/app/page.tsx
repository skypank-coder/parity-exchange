import { LedgerThread } from "@/components/landing/ledger-thread";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { Problem } from "@/components/landing/problem";
import { UnderTheHood } from "@/components/landing/under-the-hood";
import { Capabilities } from "@/components/landing/capabilities";
import { Proof } from "@/components/landing/proof";
import { GlobalRegion } from "@/components/landing/global-region";
import { Walkthrough } from "@/components/landing/walkthrough";
import { Anatomy } from "@/components/landing/anatomy";
import { LiveMarkets } from "@/components/landing/live-markets";
import { BuiltOn, SiteFooter } from "@/components/landing/built-on";

export default function Page() {
  return (
    <>
      <LedgerThread />
      <SiteHeader />
      <main className="relative">
        <Hero />
        <Problem />
        <UnderTheHood />
        <Capabilities />
        <Proof />
        <GlobalRegion />
        <Walkthrough />
        <Anatomy />
        <LiveMarkets />
        <BuiltOn />
      </main>
      <SiteFooter />
    </>
  );
}
