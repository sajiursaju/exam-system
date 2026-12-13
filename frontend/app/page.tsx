import Hero from "@/components/landing/Hero";
import BooksSection from "@/components/landing/BooksSection";
import CategoryAndNotice from "@/components/landing/CategoryAndNotice";
import Features from "@/components/landing/Features";
import CtaBanner from "@/components/landing/CtaBanner";

export default function HomePage() {
  return (
    <>
      <Hero />
      <BooksSection />
      <CategoryAndNotice />
      <Features />
      <CtaBanner />
    </>
  );
}