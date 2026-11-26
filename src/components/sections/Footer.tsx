import type { ReactNode } from "react";
import { FiMapPin, FiPhone } from "react-icons/fi";
import { Link } from "react-router-dom";
import galleryBurger from "../../assets/footer/burger.jpeg";
import galleryFries from "../../assets/footer/french-fries.jpeg";
import galleryPizza from "../../assets/footer/pizza.jpeg";
import galleryPlate from "../../assets/footer/plate.jpeg";
import {
  defaultSettings,
  formatAddress,
  useSettings,
} from "../../hooks/useSettings";

const gallery = [galleryPlate, galleryFries, galleryPizza, galleryBurger];

type FooterLink = { label: string; href: string };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Links rápidos",
    links: [
      { label: "Página Inicial", href: "#hero" },
      { label: "Menu", href: "#menu" },
      { label: "Avaliações", href: "#avaliacoes" },
      { label: "Onde estamos", href: "#contato" },
    ],
  },
  {
    title: "Sobre nós",
    links: [
      {
        label: "Política de Privacidade",
        href: "/pagina/politica-de-privacidade",
      },
      { label: "Termos de Uso", href: "/pagina/termos-de-uso" },
      { label: "Política de Reembolso", href: "/pagina/politica-de-reembolso" },
    ],
  },
];

function ContactCard({
  icon,
  primary,
  secondary,
}: {
  icon: ReactNode;
  primary: string;
  secondary: string;
}) {
  return (
    <div className="flex items-center gap-2xs">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-cream">
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="font-display text-[16px] font-medium text-cream">
          {primary}
        </span>
        <span className="font-body text-[14px] text-cream/70">{secondary}</span>
      </div>
    </div>
  );
}

export function Footer() {
  const settings = useSettings().data ?? defaultSettings;
  const { phone, hoursNote, social } = settings;
  const { line1, line2 } = formatAddress(settings);
  const socialLinks: FooterLink[] = [
    { label: "Facebook", href: social.facebook },
    { label: "Instagram", href: social.instagram },
    { label: "Linkedin", href: social.linkedin },
  ];

  return (
    <footer
      id="footer"
      data-node-id="37:1239"
      className="overflow-hidden bg-[#191919] pt-[100px]"
    >
      <div className="mx-auto flex max-w-container flex-col gap-md px-6">
        {/* Galeria — TODO(imagem): 4 fotos do Figma */}
        <div className="grid grid-cols-2 gap-xs md:grid-cols-4">
          {gallery.map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              className="h-[220px] w-full rounded-md object-cover md:h-[420px]"
            />
          ))}
        </div>

        <div className="h-px w-full bg-cream/15" />

        {/* Links + contato */}
        <div className="flex flex-col justify-between gap-2xl lg:flex-row">
          <div className="flex flex-wrap gap-2xl">
            {columns.map((col) => (
              <nav key={col.title} className="flex flex-col gap-[14px]">
                <h3 className="font-display text-[32px] font-semibold text-cream">
                  {col.title}
                </h3>
                {col.links.map((link) => {
                  const cls =
                    "font-display text-[16px] font-medium text-cream/90 transition-colors hover:text-cream";
                  return link.href.startsWith("/") ? (
                    <Link key={link.label} to={link.href} className={cls}>
                      {link.label}
                    </Link>
                  ) : (
                    <a key={link.label} href={link.href} className={cls}>
                      {link.label}
                    </a>
                  );
                })}
              </nav>
            ))}
            <nav className="flex flex-col gap-[14px]">
              <h3 className="font-display text-[32px] font-semibold text-cream">
                Contato
              </h3>
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-display text-[16px] font-medium text-cream/90 transition-colors hover:text-cream"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-md">
            <ContactCard
              icon={<FiMapPin size={20} />}
              primary={line1}
              secondary={line2}
            />
            <ContactCard
              icon={<FiPhone size={20} />}
              primary={phone}
              secondary={hoursNote}
            />
          </div>
        </div>
      </div>

      {/* Wordmark */}
      <p className="mt-xl select-none text-center font-display text-[clamp(64px,18vw,236px)] font-black uppercase leading-[0.85] tracking-[-0.01em] text-cream">
        Griddle Snack
      </p>
    </footer>
  );
}
