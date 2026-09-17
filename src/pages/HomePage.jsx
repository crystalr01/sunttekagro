import { useEffect, useState } from 'react';
import { apiFetch } from '../api/axios';
import { useTranslation } from '../context/LanguageContext';
import HeroSection from '../components/home/HeroSection';
import CategoryGrid from '../components/home/CategoryGrid';
import OfferBanner from '../components/home/OfferBanner';
import TrustBadges from '../components/home/TrustBadges';
import RoomSection from '../components/home/RoomSection';
import SeedsBanner from '../components/home/SeedsBanner';
import StoreLocator from '../components/home/StoreLocator';
import CorporateGifting from '../components/home/CorporateGifting';
import FeaturedIn from '../components/home/FeaturedIn';
import OurStory from '../components/home/OurStory';
import Testimonials from '../components/home/Testimonials';
import FAQSection from '../components/home/FAQSection';
import GardenServices from '../components/home/GardenServices';
import NewsletterSection from '../components/home/NewsletterSection';
import { ProductSectionFull } from '../components/ui/ProductSection';

const HomePage = () => {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    apiFetch('/products')
      .then(data => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(err => console.error("Failed to load products:", err));
  }, []);

  const beginnerProducts = products.filter(p => p.category === 'beginner-friendly' || p.category === 'beginner-friendly-fertilizers');
  const mostLovedProducts = products.filter(p => p.category === 'most-loved' || p.badge === 'Bestseller' || p.badge === 'Top Rated');
  const newArrivalsProducts = products.filter(p => p.category === 'new-arrivals' || p.badge === 'New' || (typeof p.id === 'number' && p.id > 1000));

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, []);

  const deduplicate = (arr) => {
    const seen = new Set();
    return arr.filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  };

  const mostLoved = mostLovedProducts.length >= 4
    ? mostLovedProducts
    : deduplicate([...mostLovedProducts, ...beginnerProducts]).slice(0, 8);

  const newArrivals = products.length > 0
    ? products
    : (newArrivalsProducts.length > 0 ? newArrivalsProducts : deduplicate([...newArrivalsProducts, ...products]));

  return (
    <>
      {/* 1. Hero */}
      <HeroSection />

      {/* 2. Categories */}
      {/* <CategoryGrid /> */}

      {/* 3. Offer Banner */}
      {/* <OfferBanner /> */}

      {/* 4. Beginner-Friendly Products */}
      <ProductSectionFull
        title={t('sections.beginnerFriendly', 'Beginner-Friendly Fertilizers')}
        products={beginnerProducts.length > 0 ? beginnerProducts : products}
        viewAllHref="/collections/beginner-friendly-fertilizers"
        bg="#FAF7F2"
      />

      {/* 5. Trust Badges — Quality Promise */}
      <TrustBadges />

      {/* 6. Most Loved */}
      {/* <ProductSectionFull
        title={t('sections.mostLoved', 'Most Loved Fertilizers')}
        products={mostLoved}
        viewAllHref="/collections/best-sellers"
      /> */}

      {/* 7. Room Section */}
      <RoomSection />

      {/* 7. New Arrivals */}
      <ProductSectionFull
        title={t('sections.newArrivals', 'New Arrivals')}
        products={newArrivals}
        viewAllHref="/collections/new-arrivals"
      />

      {/* 9. Seeds Banner */}
      <SeedsBanner />

    {/* 10. Corporate Gifting */}
    <CorporateGifting />

    {/* 11. Garden Services */}
    <GardenServices />

    {/* 12. Store Locator */}
    <StoreLocator />

    {/* 13. Featured In Press */}
    <FeaturedIn />

    {/* 14. Our Story */}
    <OurStory />

    {/* 15. Testimonials */}
    <Testimonials />

    {/* 16. Newsletter merged with FAQ */}

    {/* 17. FAQ */}
    <FAQSection />
  </>
  );
};

export default HomePage;
