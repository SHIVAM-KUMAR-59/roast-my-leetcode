import DotGrid from '@/components/DotGrid'
import Footer from '@/components/Footer'
import Form from '@/components/Form'

export default function Home() {
  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      {/* Background */}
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
      />

      {/* Form Overlay */}
      <div className="absolute h-[100vh] top-0 w-full flex flex-col items-center justify-center">
        <Form />
        <Footer />
      </div>
    </div>
  )
}
