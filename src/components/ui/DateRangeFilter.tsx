import { CalendarBlank, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useState } from "react";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type DateRange = { from: string; to: string };

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayRange(): DateRange {
  const today = dateKey(new Date());
  return { from: today, to: today };
}

function fromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function shortDate(key: string) {
  return fromKey(key).toLocaleDateString("pt-BR");
}

function makeRange(from: string, to: string): DateRange {
  return from <= to ? { from, to } : { from: to, to: from };
}

function monthsAgo(today: Date, count: number) {
  const first = new Date(today.getFullYear(), today.getMonth() - count, 1);
  const lastDay = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();
  return new Date(
    first.getFullYear(),
    first.getMonth(),
    Math.min(today.getDate(), lastDay),
  );
}

const presets = [
  {
    label: "Hoje",
    range: (today: Date) => ({ from: dateKey(today), to: dateKey(today) }),
  },
  {
    label: "Últimos 7 dias",
    range: (today: Date) => ({
      from: dateKey(
        new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6),
      ),
      to: dateKey(today),
    }),
  },
  {
    label: "Últimos 30 dias",
    range: (today: Date) => ({
      from: dateKey(
        new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29),
      ),
      to: dateKey(today),
    }),
  },
  {
    label: "Últimos 3 meses",
    range: (today: Date) => ({
      from: dateKey(monthsAgo(today, 3)),
      to: dateKey(today),
    }),
  },
  {
    label: "Últimos 12 meses",
    range: (today: Date) => ({
      from: dateKey(monthsAgo(today, 12)),
      to: dateKey(today),
    }),
  },
  {
    label: "Esse mês até a data",
    range: (today: Date) => ({
      from: dateKey(new Date(today.getFullYear(), today.getMonth(), 1)),
      to: dateKey(today),
    }),
  },
  {
    label: "Esse trimestre até a data",
    range: (today: Date) => ({
      from: dateKey(
        new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1),
      ),
      to: dateKey(today),
    }),
  },
  {
    label: "Esse ano até a data",
    range: (today: Date) => ({
      from: dateKey(new Date(today.getFullYear(), 0, 1)),
      to: dateKey(today),
    }),
  },
  {
    label: "Desde o início até a data",
    range: (today: Date) => ({ from: "1970-01-01", to: dateKey(today) }),
  },
];

const weekdays = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function CalendarMonth({
  month,
  range,
  today,
  onSelect,
}: {
  month: Date;
  range: DateRange | null;
  today: string;
  onSelect: (key: string) => void;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const offset = new Date(year, monthIndex, 1).getDay();
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const days = Array.from(
    { length: count },
    (_, index) => new Date(year, monthIndex, index + 1),
  );

  return (
    <div className="min-w-0 flex-1">
      <p className="mb-3 text-center font-body text-sm font-medium capitalize text-foreground">
        {month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((weekday) => (
          <span
            key={weekday}
            className="py-1 font-body text-xs text-muted-foreground"
          >
            {weekday}
          </span>
        ))}
        {days.map((day, index) => {
          const key = dateKey(day);
          const selected = !!range && key >= range.from && key <= range.to;
          const edge = key === range?.from || key === range?.to;
          return (
            <button
              key={key}
              type="button"
              style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
              onClick={() => onSelect(key)}
              disabled={key > today}
              aria-label={day.toLocaleDateString("pt-BR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              aria-pressed={selected}
              className={cn(
                "h-9 rounded-md font-body text-xs text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-muted-foreground/40",
                selected && "bg-secondary",
                edge &&
                  "bg-primary text-primary-foreground hover:bg-primary/90",
                key === today && !edge && "ring-1 ring-primary",
              )}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateRangeFilter({
  value,
  onChange,
}: {
  value: DateRange | null;
  onChange: (range: DateRange | null) => void;
}) {
  const today = new Date();
  const todayKey = dateKey(today);
  const [open, setOpen] = useState(false);
  const [firstMonth, setFirstMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth() - 1, 1),
  );
  const [activePreset, setActivePreset] = useState<string | null>(() =>
    value?.from === todayKey && value.to === todayKey ? "Hoje" : null,
  );
  const [anchor, setAnchor] = useState<string | null>(null);
  const nextMonth = new Date(
    firstMonth.getFullYear(),
    firstMonth.getMonth() + 1,
    1,
  );
  const canAdvance =
    dateKey(nextMonth) <
    dateKey(new Date(today.getFullYear(), today.getMonth(), 1));

  const selectDay = (key: string) => {
    setActivePreset(null);
    if (anchor) {
      onChange(makeRange(anchor, key));
      setAnchor(null);
    } else {
      onChange({ from: key, to: key });
      setAnchor(key);
    }
  };

  const setFromInput = (key: string) => {
    setActivePreset(null);
    setAnchor(null);
    onChange(key ? makeRange(key, value?.to ?? key) : null);
  };

  const setToInput = (key: string) => {
    setActivePreset(null);
    setAnchor(null);
    onChange(key ? makeRange(value?.from ?? key, key) : null);
  };

  const triggerLabel = value
    ? (activePreset ?? `${shortDate(value.from)} – ${shortDate(value.to)}`)
    : "Todo o período";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-10 max-w-full gap-2 font-normal"
        >
          <CalendarBlank size={17} />
          <span>Período</span>
          <span className="max-w-[180px] truncate rounded bg-secondary px-2 py-1 text-xs text-secondary-foreground">
            {triggerLabel}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[80vh] w-[min(720px,calc(100vw-32px))] overflow-y-auto p-0"
      >
        <div className="border-b border-border p-3">
          <p className="mb-2 font-body text-xs text-muted-foreground">
            Filtrar por
          </p>
          <div className="rounded-md border border-input bg-background px-3 py-2 font-body text-sm">
            Data de criação
          </div>
        </div>
        <div className="flex flex-col sm:flex-row">
          <div className="flex gap-1 overflow-x-auto border-b border-border p-2 sm:w-[190px] sm:shrink-0 sm:flex-col sm:border-b-0 sm:border-r">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onChange(preset.range(today));
                  setActivePreset(preset.label);
                  setAnchor(null);
                }}
                className={cn(
                  "shrink-0 rounded-md px-3 py-2 text-left font-body text-xs text-foreground hover:bg-secondary",
                  activePreset === preset.label && "bg-secondary font-medium",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="min-w-0 flex-1 p-3">
            <div className="mb-4 flex items-center gap-2">
              <Input
                type="date"
                value={value?.from ?? ""}
                max={todayKey}
                onChange={(event) => setFromInput(event.target.value)}
                aria-label="Data inicial"
                className="min-w-0 flex-1 px-2 text-xs"
              />
              <span className="text-muted-foreground">–</span>
              <Input
                type="date"
                value={value?.to ?? ""}
                max={todayKey}
                onChange={(event) => setToInput(event.target.value)}
                aria-label="Data final"
                className="min-w-0 flex-1 px-2 text-xs"
              />
            </div>
            <div className="mb-2 flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  setFirstMonth(
                    new Date(
                      firstMonth.getFullYear(),
                      firstMonth.getMonth() - 1,
                      1,
                    ),
                  )
                }
                aria-label="Meses anteriores"
              >
                <CaretLeft size={16} />
              </Button>
              <span className="font-body text-xs text-muted-foreground">
                Selecione o início e o fim
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={!canAdvance}
                onClick={() =>
                  setFirstMonth(
                    new Date(
                      firstMonth.getFullYear(),
                      firstMonth.getMonth() + 1,
                      1,
                    ),
                  )
                }
                aria-label="Próximos meses"
              >
                <CaretRight size={16} />
              </Button>
            </div>
            <div className="flex flex-col gap-5 sm:flex-row">
              <CalendarMonth
                month={firstMonth}
                range={value}
                today={todayKey}
                onSelect={selectDay}
              />
              <CalendarMonth
                month={nextMonth}
                range={value}
                today={todayKey}
                onSelect={selectDay}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-center border-t border-border p-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onChange(null);
              setActivePreset(null);
              setAnchor(null);
            }}
          >
            Limpar filtro
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
