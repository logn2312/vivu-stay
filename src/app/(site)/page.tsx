import FeaturedDestinations from "@/features/home/FeaturedDestinations";
import HomeHero from "@/features/home/HomeHero";
import RecentlyViewed from "@/features/home/RecentlyViewed";
import TopRatedHotels from "@/features/home/TopRatedHotels";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeaturedDestinations />
      <TopRatedHotels />
      <RecentlyViewed />
    </>
  );
}
