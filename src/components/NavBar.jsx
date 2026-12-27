import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";

const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

// A link when there is somewhere to go, a button when it only opens a submenu
const NavItem = ({ href, children, ...props }) =>
  href ? (
    <a href={href} {...props}>{children}</a>
  ) : (
    <button type="button" {...props}>{children}</button>
  );

const NavBar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [energyOpen, setEnergyOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const navRef = useRef(null);
  const menuToggleRef = useRef(null);

  // Close the mobile menu with Escape and return focus to its button
  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuToggleRef.current?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleFlavorLink = (flavor) => {
    setMenuOpen(false);
    setDesktopOpen(false);
    if (flavor) {
      window.dispatchEvent(new CustomEvent("select-flavor", { detail: flavor }));
    }
  };

  // Scroll hide/show
  useGSAP(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateNavbar = () => {
      const currentScrollY = window.scrollY;
      const navbar = navRef.current;
      if (!navbar) return;
      
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const progress = range > 0 ? currentScrollY / range : 0;
      navbar.style.setProperty("--progress", Math.min(1, Math.max(0, progress)));

      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        navbar.style.transform = 'translateY(calc(-100% + 3px))';
      } else {
        navbar.style.transform = 'translateY(0)';
      }
      
      lastScrollY = currentScrollY;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    };

    window.addEventListener('resize', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const navLinks = [
    { label: "ENERGY DRINKS", hasDropdown: true },
    { label: "STORE LOCATOR", href: "https://www.monsterenergy.com/en-us/where-to-buy/" },
    { label: "NEWS", href: "https://www.monsterenergy.com/en-us/news/" },
    { label: "ATHLETES", href: "https://www.monsterenergy.com/en-us/roster/" },
    { label: "PROMOS", href: "https://www.monsterenergy.com/en-us/promotions/" },
    { label: "EVENTS", href: "https://www.monsterenergy.com/en-us/events/" },
  ];

  const energyDropdownItems = [
    { label: "Original Monster", href: "#choose-energy", flavor: "Original" },
    { label: "Monster Ultra", href: "#choose-energy", flavor: "Zero Ultra" },
    { label: "Monster Juice", href: "#choose-energy", flavor: "Mango Loco" },
    { label: "Java Monster", href: "https://www.monsterenergy.com/en-us/energy-drinks/" },
    { label: "Monster Hydro", href: "https://www.monsterenergy.com/en-us/energy-drinks/" },
    { label: "Reign", href: "https://www.reignbodyfuel.com/" },
  ];

  const iconClass = "flex items-center justify-center size-11 bg-transparent border-none cursor-pointer text-monster-gray transition-colors duration-200 hover:text-[#7CB701]";

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-[#1e1e1e] font-['Barlow_Condensed',sans-serif] transition-transform duration-300"
      data-testid="site-nav"
    >

      {/* ════════════════════════════════════════════════════════
          DESKTOP
      ════════════════════════════════════════════════════════ */}
      <div className="hidden lg:flex items-center justify-between max-w-7xl mx-auto px-5 xl:px-14 h-20">

        {/* Desktop logo */}
        <a href="/" className="flex min-h-11 items-center shrink-0">
          <img
            src="/images/monster-energy-logo.webp"
            alt="Monster Energy"
            fetchPriority="high"
            decoding="async"
            className="h-10 w-auto"
          />
        </a>

        {/* Nav links */}
        <ul className="flex items-center h-20 list-none m-0 p-0">
          {navLinks.map((link) => (
            <li
              key={link.label}
              className="relative h-full flex items-center"
              onMouseEnter={() => setDesktopOpen(!!link.hasDropdown)}
              onMouseLeave={(event) => {
                if (!event.currentTarget.contains(document.activeElement)) setDesktopOpen(false);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDesktopOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !link.hasDropdown) return;
                event.currentTarget.querySelector("button").focus();
                setDesktopOpen(false);
              }}
            >
              <NavItem
                href={link.href}
                aria-expanded={link.hasDropdown ? desktopOpen : undefined}
                onFocus={link.hasDropdown ? () => setDesktopOpen(true) : undefined}
                onClick={link.hasDropdown ? () => setDesktopOpen(true) : undefined}
                className="
                relative flex items-center gap-1 px-2 xl:px-4 h-full
                text-white text-sm font-bold tracking-[0.08em] uppercase
                bg-transparent border-none cursor-pointer whitespace-nowrap
                transition-colors duration-200 hover:text-monster-green
                after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0
                after:h-0.5 after:bg-monster-green
                after:scale-x-0 after:transition-transform after:duration-200
                hover:after:scale-x-100
              "
              >
                {link.label}
                {link.hasDropdown && (
                  <svg
                    className={`w-2 h-2 fill-none stroke-current stroke-2 transition-transform duration-200 ${desktopOpen ? "rotate-180" : ""}`}
                    strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                )}
              </NavItem>

              {link.hasDropdown && (
                <div hidden={!desktopOpen} className="
                  absolute top-full left-0 min-w-45
                  bg-reserve-bg border border-[#1e1e1e] border-t-2 border-t-monster-green
                  z-100
                ">
	                  {energyDropdownItems.map((item) => (
	                    <a key={item.label} href={item.href} onClick={() => handleFlavorLink(item.flavor)} className="
	                      flex min-h-11 items-center px-4 py-2
	                      text-monster-gray text-sm font-semibold tracking-[0.06em] uppercase
	                      no-underline transition-colors duration-150
	                      hover:text-monster-green hover:bg-monster-green/6
	                    ">
	                      {item.label}
	                    </a>
	                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a className="nav-choose" href="#choose-energy">Choose energy</a>
          <a href="https://www.monsterenergy.com/en-us/where-to-buy/" aria-label="Store locator" className={iconClass}><PinIcon /></a>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          MOBILE — hamburger left · M logo center · icons right
      ════════════════════════════════════════════════════════ */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14">

        {/* Hamburger */}
        <button
          ref={menuToggleRef}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          data-testid="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex size-11 flex-col items-center justify-center gap-1.25 bg-transparent border-none cursor-pointer p-[0.4rem]"
        >
          <span className={`block w-5.5 h-0.5 bg-white rounded-sm transition-transform duration-300 ${menuOpen ? "translate-y-1.75 rotate-45" : ""}`} />
          <span className={`block w-5.5 h-0.5 bg-white rounded-sm transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block w-5.5 h-0.5 bg-white rounded-sm transition-transform duration-300 ${menuOpen ? "-translate-y-1.75 -rotate-45" : ""}`} />
        </button>

        {/* Mobile logo */}
        <a href="/" className="grid size-11 place-items-center absolute left-1/2 -translate-x-1/2">
          <img
            src="/images/monster-claw-mark.webp"
            alt="Monster Energy"
            fetchPriority="high"
            decoding="async"
            className="h-10 w-auto"
          />
        </a>

        {/* Icons */}
        <div className="flex items-center gap-1">
          <a href="https://www.monsterenergy.com/en-us/where-to-buy/" aria-label="Store locator" className={iconClass}><PinIcon /></a>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          MOBILE DRAWER
      ════════════════════════════════════════════════════════ */}
      <div
        id="mobile-navigation"
        data-testid="mobile-navigation"
        className={`lg:hidden max-h-[calc(100dvh-3.5rem-1px)] overflow-y-auto overscroll-contain flex-col bg-reserve-bg border-t border-[#1e1e1e] py-2 ${menuOpen ? "flex" : "hidden"}`}
      >
        {navLinks.map((link) => (
          <div key={link.label}>
              <NavItem
                href={link.href}
                onClick={() => (link.hasDropdown ? setEnergyOpen(!energyOpen) : setMenuOpen(false))}
                aria-expanded={link.hasDropdown ? energyOpen : undefined}
                className="
                flex justify-between items-center w-full text-left
                px-6 py-3 bg-transparent border-none cursor-pointer
                text-white text-base font-bold tracking-[0.08em] uppercase
                transition-colors duration-200 hover:text-monster-green
              "
            >
              {link.label}
              {link.hasDropdown && (
                <svg
                  width="12" height="12" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round"
                  className={`transition-transform duration-200 ${energyOpen ? "rotate-180" : ""}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              )}
            </NavItem>

            {link.hasDropdown && energyOpen && (
              <div className="flex flex-col ml-6 border-l-2 border-monster-green bg-main-bg">
	                {energyDropdownItems.map((item) => (
	                  <a key={item.label} href={item.href} onClick={() => handleFlavorLink(item.flavor)} className="
	                    flex min-h-11 items-center px-4 py-2
	                    text-monster-gray text-sm font-semibold tracking-[0.06em] uppercase
	                    no-underline transition-colors duration-150 hover:text-monster-green
	                  ">
	                    {item.label}
	                  </a>
	                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <span aria-hidden="true" className="nav-progress" />
    </nav>
  );
};

export default NavBar;
