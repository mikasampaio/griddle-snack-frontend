import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export type Settings = {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  uf: string;
  phone: string;
  hoursNote: string;
  email: string;
  social: { facebook: string; instagram: string; linkedin: string };
  hours: { day: string; open: string; close: string; enabled: boolean }[];
  reviews: { quote: string; name: string; rating: number }[];
};

// Monta o endereço em duas linhas para exibição na landing.
export function formatAddress(s: Settings): { line1: string; line2: string } {
  const line1 = [[s.street, s.number].filter(Boolean).join(", "), s.complement]
    .filter(Boolean)
    .join(" - ");
  const cityUf = [s.city, s.uf].filter(Boolean).join("/");
  const line2 = [s.neighborhood, cityUf, s.cep && `CEP ${s.cep}`]
    .filter(Boolean)
    .join(" — ");
  return { line1, line2 };
}

// Fallback usado enquanto carrega ou se a API estiver fora (espelha o seed da migration).
export const defaultSettings: Settings = {
  cep: "01310-100",
  street: "Av. Paulista",
  number: "1000",
  complement: "",
  neighborhood: "Bela Vista",
  city: "São Paulo",
  uf: "SP",
  phone: "(11) 4100-5678",
  hoursNote: "Ter a Dom, 11h às 22h",
  email: "contato@griddlesnack.com",
  social: { facebook: "#", instagram: "#", linkedin: "#" },
  hours: [
    { day: "Segunda", open: "11:00", close: "22:00", enabled: true },
    { day: "Terça", open: "11:00", close: "22:00", enabled: true },
    { day: "Quarta", open: "11:00", close: "22:00", enabled: true },
    { day: "Quinta", open: "11:00", close: "22:00", enabled: true },
    { day: "Sexta", open: "11:00", close: "22:00", enabled: true },
    { day: "Sábado", open: "12:00", close: "19:00", enabled: true },
    { day: "Domingo", open: "12:00", close: "19:00", enabled: true },
  ],
  reviews: [
    {
      quote:
        "Melhor hambúrguer que já comi em São Paulo. A carne desmancha e o atendimento é impecável.",
      name: "André R.",
      rating: 5,
    },
    {
      quote:
        "Peço toda semana e nunca decepciona. O smash é viciante e chega sempre quentinho.",
      name: "Sara Oliveira",
      rating: 5,
    },
    {
      quote:
        "Ambiente aconchegante, preço justo e sabor de comida feita com carinho. Recomendo demais!",
      name: "Bruna M.",
      rating: 4,
    },
  ],
};

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await api.get<Partial<Settings>>("/settings")).data,
    // Mantém os defaults enquanto carrega e preenche campos ausentes.
    select: (data) => ({ ...defaultSettings, ...data }) as Settings,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Settings) =>
      (await api.put<Settings>("/settings", { data })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });
}
