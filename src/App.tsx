import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'                    
import { ClientFeedback } from '@/components/feedback/ClientFeedback'
import { Hero } from '@/components/hero/Hero'
import { VideoSection } from '@/components/video/VideoSection'

function App() {
  return (
    <MotionConfig reducedMotion="user">                         
      <LazyMotion features={domAnimation} strict>
        <main>
          <Hero />
          <VideoSection id="work" number={1} category="talking-head" titleKey="sections.talkingHead.title" />
          <VideoSection id="motion" number={2} category="motion" titleKey="sections.motion.title" />
          <ClientFeedback />
        </main>
      </LazyMotion>
    </MotionConfig>                                             
  )
}

export default App