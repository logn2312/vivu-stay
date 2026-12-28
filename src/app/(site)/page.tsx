import FeaturedDestinations from "@/features/home/FeaturedDestinations";
import HomeHero from "@/features/home/HomeHero";
import TopRatedHotels from "@/features/home/TopRatedHotels";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeaturedDestinations />
      <TopRatedHotels />
    </>
  );
}
