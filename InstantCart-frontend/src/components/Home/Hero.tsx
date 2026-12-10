import {
  ArrowRightIcon,
  ClockIcon,
  LeafIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

const HERO_BG_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=85";

function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8">
      <div className="relative overflow-hidden rounded-3xl bg-[#083D24] min-h-[440px] sm:min-h-[480px] lg:min-h-[520px] flex items-center shadow-[0_24px_60px_-20px_rgba(8,61,36,0.45)]">
        {/* Background Produce Image */}
        <img
          src={HERO_BG_IMAGE}
          alt="Fresh organic vegetables and groceries"
          className="absolute inset-0 h-full w-full object-cover object-center scale-105"
        />

        {/* Smooth Forest-Green Gradient Blend (keeps text crisp while image shines on the right) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#083D24] via-[#083D24]/90 to-[#083D24]/45 lg:via-[#083D24]/85 lg:to-[#083D24]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#062B19]/80 via-transparent to-transparent"
        />

        {/* Content Grid */}
        <div className="relative z-10 w-full grid items-center gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-14 lg:py-18">
          {/* Left Copy & CTAs */}
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold tracking-wide text-orange-200 bg-white/10 border border-white/15 rounded-full backdrop-blur-md mb-6">
              <LeafIcon className="size-3.5 text-[#F97316]" />
              Farm-Fresh &amp; Organic
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] text-white leading-[1.1] tracking-tight font-bold mb-5 drop-shadow-xs">
              Nourish your home with
              <span className="text-[#F97316] block mt-1">
                Earth&apos;s finest
              </span>
            </h1>

            <p className="text-sm sm:text-base text-emerald-50/85 leading-relaxed mb-8 max-w-md">
              Everything you need, delivered fresh to your doorstep. Shop
              easily, eat better, and enjoy more convenience every day.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to="/products"
                className="group px-7 py-3.5 bg-[#F97316] hover:bg-orange-600 text-white text-sm font-semibold rounded-full shadow-lg shadow-orange-500/30 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                Shop Now
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to="/deals"
                className="px-7 py-3.5 bg-white/12 hover:bg-white/20 text-white text-sm font-semibold rounded-full transition-all border border-white/25 backdrop-blur-md active:scale-[0.98]"
              >
                Explore Deals
              </Link>
            </div>

            {/* Trust Row */}
            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-emerald-50/85">
              <span className="inline-flex items-center gap-2">
                <TruckIcon className="size-4 text-[#F97316]" />
                Express Delivery
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheckIcon className="size-4 text-emerald-300" />
                100% Quality Guaranteed
              </span>
            </div>
          </div>

          {/* Right Floating Glass Cards (Desktop) */}
          <div className="hidden lg:flex flex-col items-end justify-end gap-4 self-end">
            <div className="flex items-center gap-3.5 rounded-2xl bg-white/95 backdrop-blur-md px-4 py-3.5 shadow-xl border border-white/60 max-w-xs">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F97316]">
                <ClockIcon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#083D24] leading-tight">
                  30-Min Delivery
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Fresh from local farms to your kitchen
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-[#083D24]/80 backdrop-blur-md px-4 py-3 shadow-lg border border-white/15 text-white">
              <SparklesIcon className="size-4 text-[#F97316] shrink-0" />
              <span className="text-xs font-semibold">
                Up to 40% OFF on daily fresh picks
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
