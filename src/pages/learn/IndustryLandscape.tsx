import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  TrendingUp,
  Building2,
  Briefcase,
  Calendar,
  DollarSign,
  Star,
} from "lucide-react";
import {
  INDUSTRY_COMPANIES,
  MARKET_STATS,
  CAREER_PATHS,
} from "@/data/industryData";
import type { IndustryCompany, CareerPath } from "@/data/industryData";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const DEMAND_COLORS: Record<string, string> = {
  "High and growing": "#22c55e",
  "Very high (billions in market cap)": "#16a34a",
  "Growing rapidly with regulation": "#eab308",
  "High at AI companies and enterprises": "#6366f1",
};

function CompanyCard({ company }: { company: IndustryCompany }) {
  const [open, setOpen] = useState(false);

  return (
    <Card hover>
      <button
        className="w-full text-left"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-gray-100">{company.name}</h3>
            <Badge
              text={company.category}
              color="#6366f1"
              variant="outline"
            />
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-500 shrink-0 mt-1 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </div>
        <p className="mt-2 text-sm text-gray-400">{company.description}</p>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3 border-t border-border-subtle pt-4 text-sm">
              <div className="flex items-start gap-2">
                <DollarSign
                  size={14}
                  className="text-green-400 mt-0.5 shrink-0"
                />
                <div>
                  <span className="font-medium text-gray-300">Revenue: </span>
                  <span className="text-gray-400">{company.revenue}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar
                  size={14}
                  className="text-accent-light mt-0.5 shrink-0"
                />
                <div>
                  <span className="font-medium text-gray-300">Founded: </span>
                  <span className="text-gray-400">{company.founded}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Star
                  size={14}
                  className="text-yellow-400 mt-0.5 shrink-0"
                />
                <div>
                  <span className="font-medium text-gray-300">Notable: </span>
                  <span className="text-gray-400">{company.notable}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <TrendingUp
                  size={14}
                  className="text-purple-400 mt-0.5 shrink-0"
                />
                <div>
                  <span className="font-medium text-gray-300">
                    Why it matters:{" "}
                  </span>
                  <span className="text-gray-400">{company.relevance}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function CareerCard({ career }: { career: CareerPath }) {
  const demandColor = DEMAND_COLORS[career.demand] ?? "#6b7280";

  return (
    <Card>
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-semibold text-gray-100">{career.title}</h3>
        <Badge text={career.demand} color={demandColor} />
      </div>
      <p className="text-sm text-gray-400 leading-relaxed">
        {career.description}
      </p>
    </Card>
  );
}

export default function IndustryLandscape() {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <header>
        <h1 className="text-3xl font-bold text-gray-100">
          The RLHF Industry Landscape
        </h1>
        <p className="mt-2 text-gray-400">
          Who is building, training, and evaluating the models that power modern
          AI, and where the opportunities are for people with evaluation skills.
        </p>
      </header>

      {/* Market stats */}
      <section>
        <h2 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-accent-light" />
          Market at a Glance
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MARKET_STATS.map((stat) => (
            <Card key={stat.label}>
              <p className="text-2xl font-bold text-accent-light">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-gray-500">{stat.label}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Companies */}
      <section>
        <h2 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
          <Building2 size={20} className="text-accent-light" />
          Key Companies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INDUSTRY_COMPANIES.map((company) => (
            <CompanyCard key={company.name} company={company} />
          ))}
        </div>
      </section>

      {/* Career paths */}
      <section>
        <h2 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
          <Briefcase size={20} className="text-accent-light" />
          Career Paths in RLHF and Evaluation
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CAREER_PATHS.map((career) => (
            <CareerCard key={career.title} career={career} />
          ))}
        </div>
      </section>
    </div>
  );
}
