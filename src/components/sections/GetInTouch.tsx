import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import contactBg from "../../assets/contact/background.png";
import {
  defaultSettings,
  formatAddress,
  useSettings,
} from "../../hooks/useSettings";
import { Eyebrow } from "../ui/Eyebrow";

export function GetInTouch() {
  const settings = useSettings().data ?? defaultSettings;
  const { phone, email, hours } = settings;
  const { line1, line2 } = formatAddress(settings);

  return (
    <section
      id="contato"
      data-node-id="40:367"
      className="flex justify-center bg-white px-6 py-5xl md:px-2xl"
    >
      <div className="relative w-full max-w-container overflow-hidden rounded-[28px] bg-ink p-md md:p-2xl">
        <img
          src={contactBg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative flex max-w-[655px] flex-col gap-md rounded-[28px] bg-cream p-xl">
          <div className="flex flex-col gap-sm">
            <Eyebrow>Contato</Eyebrow>
            <h2 className="font-display text-[clamp(40px,7vw,72px)] font-black leading-[1] tracking-[-1px] text-ink">
              Sabor que alegra cada mordida.
            </h2>
            <p className="max-w-[411px] font-body text-[16px] leading-[1.5] text-ink/85">
              Passa na loja, liga ou manda mensagem — a gente te espera com a
              chapa quente.
            </p>
          </div>

          <div className="flex flex-col gap-sm sm:flex-row">
            {/* Encontre-nos */}
            <div className="flex flex-1 flex-col gap-md bg-white p-sm">
              <h3 className="font-display text-[24px] font-black tracking-[-0.2px] text-ink">
                Encontre-nos
              </h3>
              <ul className="flex flex-col gap-xs text-[14px] text-ink">
                <li className="flex items-start gap-2xs">
                  <FiMapPin
                    className="mt-[2px] shrink-0 text-accent"
                    size={20}
                  />
                  <span>
                    {line1}
                    {line2 && (
                      <>
                        <br />
                        {line2}
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-center gap-2xs">
                  <FiPhone className="shrink-0 text-accent" size={20} />
                  {phone}
                </li>
                <li className="flex items-center gap-2xs">
                  <FiMail className="shrink-0 text-accent" size={20} />
                  {email}
                </li>
              </ul>
            </div>

            {/* Horários */}
            <div className="flex flex-1 flex-col gap-md bg-white p-sm">
              <h3 className="font-display text-[24px] font-black tracking-[-0.2px] text-ink">
                Horário de funcionamento
              </h3>
              <ul className="flex flex-col gap-xs">
                {hours.map((h) => {
                  // tolera dados antigos ({ day, time }) ainda gravados no banco
                  const legacy = (h as { time?: string }).time;
                  const time =
                    legacy ??
                    (h.enabled ? `${h.open} às ${h.close}` : "Fechado");
                  return (
                    <li
                      key={h.day}
                      className="flex items-center justify-between gap-md"
                    >
                      <span className="font-body text-[14px] text-ink">
                        {h.day}
                      </span>
                      <span className="font-display text-[16px] font-semibold tracking-[0.2px] text-accent">
                        {time}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
