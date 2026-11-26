// Estilos tipográficos aplicados ao HTML renderizado (editor + página pública),
// já que o preflight do Tailwind zera headings/listas.
export const proseClass =
  "[&_h1]:mt-md [&_h1]:font-display [&_h1]:text-[28px] [&_h1]:font-black [&_h1]:text-ink " +
  "[&_h2]:mt-md [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:text-ink " +
  "[&_h3]:mt-sm [&_h3]:text-[18px] [&_h3]:font-semibold [&_h3]:text-ink " +
  "[&_p]:mb-2xs [&_ul]:mb-2xs [&_ul]:list-disc [&_ul]:pl-6 " +
  "[&_ol]:mb-2xs [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-3xs " +
  "[&_blockquote]:my-sm [&_blockquote]:border-l-4 [&_blockquote]:border-neutral-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-ink/70 " +
  "[&_code]:rounded [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:py-[1px] [&_code]:font-mono [&_code]:text-[13px] " +
  "[&_hr]:my-md [&_hr]:border-neutral-200 " +
  "[&_strong]:font-semibold [&_a]:text-accent [&_a]:underline";
