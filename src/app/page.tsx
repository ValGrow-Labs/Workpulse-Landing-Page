import SmoothScroll from '@/components/SmoothScroll';
import SceneBackdrop from '@/components/SceneBackdrop';
import ChipStage from '@/components/ChipStageLazy';
import Nav from '@/components/Nav';
import Hero from '@/components/sections/Hero';
import Rules from '@/components/sections/Rules';
import Quiet from '@/components/sections/Quiet';
import Capture from '@/components/sections/Capture';
import Heat from '@/components/sections/Heat';
import Inside from '@/components/sections/Inside';
import Week from '@/components/sections/Week';
import Wordmark from '@/components/sections/Wordmark';
import Offline from '@/components/sections/Offline';
import RuleLab from '@/components/sections/RuleLab';
import Samples from '@/components/sections/Samples';
import Privacy from '@/components/sections/Privacy';
import Roles from '@/components/sections/Roles';
import Claims from '@/components/sections/Claims';
import Apps from '@/components/sections/Apps';
import Marquee from '@/components/Marquee';
import Rollout from '@/components/sections/Rollout';
import Faq from '@/components/Faq';
import DemoSection from '@/components/DemoSection';
import Footer from '@/components/Footer';

/**
 * One continuous film in chapters: each chapter holds the screen while you scroll, the light changes between
 * them (SceneBackdrop), and the WorkPulse core moves through every one of them (ChipStage).
 */
export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-night"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <SceneBackdrop />
      <ChipStage />
      <Nav />
      <main id="main" className="relative z-10 overflow-x-clip">
        <Hero />
        <Rules />
        <Quiet />
        <Capture />
        <Heat />
        <Inside />
        <Week />
        <Wordmark />
        <Offline />
        <RuleLab />
        <Samples />
        <Privacy />
        <Roles />
        <Claims />
        <Apps />
        <Marquee />
        <Rollout />
        <Faq />
        <DemoSection />
      </main>
      <Footer />
    </>
  );
}
