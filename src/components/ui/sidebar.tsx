import { SidebarSimple } from "@phosphor-icons/react";
import { Slot } from "@radix-ui/react-slot";
import {
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { cn } from "../../lib/utils";
import { Button } from "./button";

type SidebarContextValue = { open: boolean; toggleSidebar: () => void };
const SidebarContext = createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("Sidebar deve estar dentro de SidebarProvider");
  return context;
}

function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(
    () =>
      window.innerWidth >= 768 &&
      localStorage.getItem("admin:sidebar") !== "closed",
  );
  const toggleSidebar = () => setOpen((value) => !value);

  useEffect(() => {
    localStorage.setItem("admin:sidebar", open ? "open" : "closed");
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "b" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <SidebarContext.Provider value={{ open, toggleSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
}

function Sidebar({ className, ...props }: HTMLAttributes<HTMLElement>) {
  const { open, toggleSidebar } = useSidebar();
  return (
    <>
      <div className="w-16 shrink-0 md:hidden" aria-hidden="true" />
      {open && (
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Fechar menu"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}
      <aside
        data-state={open ? "expanded" : "collapsed"}
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar font-body text-sidebar-foreground transition-[width] duration-200 md:relative md:inset-auto md:z-auto",
          open ? "w-60" : "w-16",
          className,
        )}
        {...props}
      />
    </>
  );
}

function SidebarHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 border-b border-sidebar-border p-3",
        className,
      )}
      {...props}
    />
  );
}

function SidebarContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("min-h-0 flex-1 overflow-y-auto p-2", className)}
      {...props}
    />
  );
}

function SidebarFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("border-t border-sidebar-border p-2", className)}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1", className)} {...props} />;
}

function SidebarMenuButton({
  className,
  asChild = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      className={cn(
        "flex h-9 w-full items-center gap-3 overflow-hidden rounded-md px-3 font-body text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium",
        className,
      )}
      {...props}
    />
  );
}

function SidebarTrigger({ className }: { className?: string }) {
  const { open, toggleSidebar } = useSidebar();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-label={open ? "Recolher menu" : "Expandir menu"}
      title={open ? "Recolher menu (Ctrl+B)" : "Expandir menu (Ctrl+B)"}
      className={className}
    >
      <SidebarSimple size={20} />
    </Button>
  );
}

export {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
};
