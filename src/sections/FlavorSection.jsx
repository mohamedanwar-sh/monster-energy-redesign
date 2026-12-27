import { useMediaQuery } from "react-responsive";
import FlavorSlider from "../components/FlavorSlider";
import FlavorTitle from "../components/FlavorTitle";
const FlavorSection = () => {
  const reduceMotion = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });

  return (
    <section id="flavors" className="flavor-section overflow-clip">
      <div className="flavor-track h-full flex motion-safe:xl:flex-row flex-col items-center relative">
        <div className="motion-safe:xl:w-[57%] flex-none min-h-80 py-8 motion-safe:xl:py-0 motion-safe:xl:h-full md:mt-20 xl:mt-0">
          <FlavorTitle reduceMotion={reduceMotion} />
        </div>
        <div className="h-full">
          <FlavorSlider reduceMotion={reduceMotion} />
        </div>
      </div>
      <a href="#choose-energy" className="flavor-next-link">
        Pick your energy
      </a>
    </section>
  );
};

export default FlavorSection;
