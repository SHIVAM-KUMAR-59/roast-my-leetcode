import DotGrid from '../components/DotGrid'
import Footer from '../components/Footer'
import Form from '../components/Form'

export default function Home() {
  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Background DotGrid - Fixed position to cover entire viewport */}
      <div className="fixed inset-0 z-0">
        <DotGrid
          dotSize={5}
          gap={15}
          baseColor="#271E37"
          activeColor="#5227FF"
          proximity={120}
          shockRadius={250}
          shockStrength={5}
          resistance={750}
          returnDuration={1.5}
          className="w-full h-full"
        />
      </div>

      {/* Main content with proper flex layout */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Form container - takes remaining space and centers form */}
        <div className="flex-1 flex items-center justify-center p-4 pb-32 sm:pb-24">
          <div className="w-full max-w-md">
            <Form />
          </div>
        </div>

        {/* Footer - positioned at bottom */}
        <Footer />
      </div>
    </div>
  )
}
