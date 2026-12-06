import { StudioTopBar } from "@/components/StudioTopBar";
import { HeroCompositor } from "@/components/HeroCompositor";
import { TimelineScrubberSection } from "@/components/TimelineScrubberSection";
import { ComparisonLabSection } from "@/components/ComparisonLabSection";
import { ArchitectureSection } from "@/components/ArchitectureSection";
import { ToolExplorerSection } from "@/components/ToolExplorerSection";
import { QuickStartSection } from "@/components/QuickStartSection";
import { StudioFooter } from "@/components/StudioFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0B10] text-[#F4F5FA]">
      <StudioTopBar />
      <main>
        <HeroCompositor />
        <TimelineScrubberSection />
        <ComparisonLabSection />
        <ArchitectureSection />
        <ToolExplorerSection />
        <QuickStartSection />
      </main>
      <StudioFooter />
    </div>
  );
}
