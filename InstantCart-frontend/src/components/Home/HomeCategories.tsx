import { Link } from "react-router-dom";
import { categoriesData } from "../../assets/data";

function HomeCategories() {
  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#083D24]">
              Browse Categories
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Find exactly what you need by category
            </p>
          </div>

          <Link
            to="/products"
            onClick={() => window.scrollTo(0, 0)}
            className="text-xs sm:text-sm font-semibold text-[#F97316] hover:text-orange-600 transition-colors shrink-0"
          >
            View all
          </Link>
        </div>

        {/* Responsive Scroll on Mobile/Tablet -> Clean Grid on Desktop */}
        <div
          className="
            mt-6 sm:mt-8
            flex items-start gap-3 sm:gap-4
            overflow-x-auto no-scrollbar
            pb-2 -mx-4 px-4 sm:mx-0 sm:px-0
            snap-x snap-mandatory
            lg:grid lg:grid-cols-6 xl:grid-cols-8 lg:overflow-visible
          "
        >
          {categoriesData.map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              onClick={() => window.scrollTo(0, 0)}
              className="
                group shrink-0 snap-start
                w-24 sm:w-28 lg:w-auto
                flex flex-col items-center gap-2.5
                p-2 rounded-2xl
                hover:bg-zinc-50
                transition-colors
              "
            >
              <div
                className="
                  size-20 sm:size-24 p-3
                  rounded-2xl
                  bg-zinc-100/90
                  border border-zinc-200/70
                  flex items-center justify-center
                  overflow-hidden
                  group-hover:border-[#083D24]/30
                  group-hover:bg-emerald-50/50
                  group-hover:shadow-sm
                  transition-all duration-200
                "
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                />
              </div>

              <span className="text-xs sm:text-[13px] font-semibold text-zinc-700 group-hover:text-[#083D24] text-center leading-tight line-clamp-2 transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomeCategories;
