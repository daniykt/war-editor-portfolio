import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import { About } from '@/components/about/About'
import { Contact } from '@/components/contact/Contact'
import { HandCursor } from '@/components/cursor/HandCursor'
import { ClientFeedback } from '@/components/feedback/ClientFeedback'
import { Hero } from '@/components/hero/Hero'
import { Footer } from '@/components/layout/Footer'
import { ScrollStrip } from '@/components/strip/ScrollStrip'
import { VideoSection } from '@/components/video/VideoSection'
import { useClickSounds } from '@/hooks/useClickSounds'
import { useScrollToHash } from '@/hooks/useScrollToHash'

function App() {
  useScrollToHash()
  useClickSounds()

  return (
    <MotionConfig reducedMotion="user">                         
      <LazyMotion features={domAnimation} strict>
        <main>
          <Hero />
          {/* lg: o pt da 01 é menor que o da 02, então a âncora rola só 40px a mais */}
          <VideoSection
            id="work"
            number={1}
            category="talking-head"
            titleKey="sections.talkingHead.title"
            className="pt-0 md:pt-12 lg:pt-30 lg:-scroll-mt-10"
          />
          <VideoSection id="motion" number={2} category="motion" titleKey="sections.motion.title" />
          <ScrollStrip />
          <ClientFeedback />
          <About />
          <Contact />
        </main>
        <Footer />
        <HandCursor />
      </LazyMotion>
    </MotionConfig>                                             
  )
}

export default App