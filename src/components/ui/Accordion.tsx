import * as RadixAccordion from "@radix-ui/react-accordion";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { forwardRef } from "react";
import type { ReactNode } from "react";

interface AccordionItem {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

interface AccordionProps {
  items: AccordionItem[];
  className?: string;
}

function Accordion({ items, className = "" }: AccordionProps) {
  const defaultValues = items
    .filter((item) => item.defaultOpen)
    .map((_, i) => `item-${i}`);

  return (
    <RadixAccordion.Root
      type="multiple"
      defaultValue={defaultValues}
      className={className}
    >
      {items.map((item, i) => (
        <AccordionItemComponent key={i} value={`item-${i}`} title={item.title}>
          {item.children}
        </AccordionItemComponent>
      ))}
    </RadixAccordion.Root>
  );
}

interface AccordionItemComponentProps {
  value: string;
  title: string;
  children: ReactNode;
}

function AccordionItemComponent({
  value,
  title,
  children,
}: AccordionItemComponentProps) {
  return (
    <RadixAccordion.Item value={value} className="border-b border-border-subtle">
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>{children}</AccordionContent>
    </RadixAccordion.Item>
  );
}

const AccordionTrigger = forwardRef<
  HTMLButtonElement,
  RadixAccordion.AccordionTriggerProps
>(({ children, ...props }, ref) => (
  <RadixAccordion.Header>
    <RadixAccordion.Trigger
      ref={ref}
      className="group flex w-full items-center justify-between py-3 text-sm font-medium text-gray-200 hover:text-accent-light transition-colors duration-200"
      {...props}
    >
      {children}
      <ChevronDown
        size={16}
        className="text-gray-500 transition-transform duration-200 group-data-[state=open]:rotate-180 group-data-[state=open]:text-accent-light"
      />
    </RadixAccordion.Trigger>
  </RadixAccordion.Header>
));

AccordionTrigger.displayName = "AccordionTrigger";

const AccordionContent = forwardRef<
  HTMLDivElement,
  RadixAccordion.AccordionContentProps
>(({ children, ...props }, ref) => (
  <RadixAccordion.Content ref={ref} {...props} asChild forceMount>
    <AnimatePresence initial={false}>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="pb-3 text-sm text-gray-400">{children}</div>
      </motion.div>
    </AnimatePresence>
  </RadixAccordion.Content>
));

AccordionContent.displayName = "AccordionContent";

export { Accordion };
export type { AccordionProps, AccordionItem };
