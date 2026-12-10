import { Link } from "react-router-dom";
import { footerData } from "../assets/data";
import logo from "../assets/Logo.png";

const Footer = () => {
  return (
    <footer className="border-t border-zinc-200/60 bg-white text-zinc-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              to="/"
              className="group inline-flex shrink-0 items-center gap-2.5"
            >
              <img
                src={logo}
                alt="InstantCart"
                className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <span className="text-lg font-medium tracking-tight text-zinc-800">
                InstantCart
              </span>
            </Link>

            <p className="text-sm font-normal leading-relaxed text-zinc-400">
              {footerData.brand.description}
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              {footerData.brand.socials.map((social, i) => (
                <a
                  key={i}
                  href={social.link}
                  className="flex size-9 items-center justify-center rounded-xl border border-zinc-200/70 bg-zinc-50/70 text-zinc-500 transition-all duration-200 hover:border-emerald-200/80 hover:bg-emerald-50/80 hover:text-emerald-600"
                >
                  <social.icon className="size-4 stroke-[1.75]" />
                </a>
              ))}
            </div>
          </div>

          {footerData.sections.map((section, i) => (
            <div key={i}>
              <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-800">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {section.links.map((link, idx) => (
                  <li key={idx}>
                    {link.to ? (
                      <Link
                        to={link.to}
                        className="text-sm font-normal text-zinc-500 transition-colors duration-200 hover:text-emerald-600"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm font-normal text-zinc-500 transition-colors duration-200 hover:text-emerald-600"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-800">
              Contact Us
            </h3>
            <ul className="space-y-3">
              {footerData.contact.map((item, i) => {
                const Icon = item.icon;
                return (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm font-normal text-zinc-500"
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-emerald-50/80 text-emerald-600">
                      <Icon className="size-3.5 stroke-[1.75]" />
                    </span>
                    <span className="leading-relaxed">{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-100 pt-6 sm:flex-row">
          <p className="text-xs font-normal text-zinc-400">
            {footerData.bottom.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {footerData.bottom.links.map((link, i) => (
              <a
                key={i}
                href={link.href}
                className="text-xs font-normal text-zinc-400 transition-colors duration-200 hover:text-zinc-600"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
