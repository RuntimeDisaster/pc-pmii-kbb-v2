'use client'
import { Kepala as Navbar, Kaki as Footer } from '@/components/Kepala'
import GallerySection from '@/components/landing/GallerySection'
import StructureSection from '@/components/landing/StructureSection'
import ContactSection from '@/components/landing/ContactSection'

export default function Page() {
  return (
    <main className="terang min-h-screen">
      <Navbar />
      <div className="mx-auto mt-4 max-w-6xl px-4"><div className="rounded-3xl bg-gradient-to-br from-[#0f1f4d] to-[#1e40af] p-8 text-center"><p className="font-serif text-3xl font-bold text-[#fff]">Tentang Kami</p><p className="mt-1 text-sm text-[#dbeafe]">Galeri, struktur, dan kontak</p></div></div>
      <GallerySection />
      <StructureSection />
      <ContactSection />
      <Footer />
    </main>
  )
}
