import { HeroSection } from '@/features/home/components/HeroSection';
import { AboutSection } from '@/components/blocks/about-section';
import { CTASection } from '@/components/blocks/cta-section';
import { StoreStatus } from '@/features/menu/components/StoreClosed';
import { menuService } from '@/services/menu.service';
import { Banner } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [banners, config] = await Promise.all([
    menuService.getBanners().catch(() => [] as Banner[]),
    menuService.getStoreStatus().catch(() => null),
  ]);

  const slides = banners.map((banner) => ({
    title: banner.title,
    text: banner.description || '',
    image: banner.image,
    imageFit: banner.imageFit,
    cta: banner.ctaText || 'Ver menú',
    ctaHref: '/menu',
  }));

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1200px] px-4 pt-3">
        <StoreStatus config={config} />
      </div>
      <HeroSection slides={slides} />
      <AboutSection schedule={config?.dailySchedule} />
      <CTASection />
    </div>
  );
}
