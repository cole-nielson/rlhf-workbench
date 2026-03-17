import * as RadixTabs from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import { useState } from "react";
import type { ReactNode } from "react";

interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  className?: string;
}

function Tabs({ items, defaultValue, className = "" }: TabsProps) {
  const defaultTab = defaultValue ?? items[0]?.value;
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <RadixTabs.Root
      value={activeTab}
      onValueChange={setActiveTab}
      className={className}
    >
      <RadixTabs.List className="relative flex border-b border-border-subtle">
        {items.map((item) => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            className="relative px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-gray-200 data-[state=active]:text-accent-light transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded-t-md"
          >
            {item.label}
            {activeTab === item.value && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-light"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map((item) => (
        <RadixTabs.Content
          key={item.value}
          value={item.value}
          className="pt-4 focus-visible:outline-none"
        >
          {item.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}

export { Tabs };
export type { TabsProps, TabItem };
