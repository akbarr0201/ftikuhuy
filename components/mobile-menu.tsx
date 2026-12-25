"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function MobileMenu({
  links,
  accountHref,
  accountLabel,
}: {
  links: string[][];
  accountHref: string;
  accountLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 620px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return <>
    <button className="menu-toggle" style={mobile ? { display: "flex", position: "fixed", top: 13, right: 17, zIndex: 100, width: 38, height: 38, minWidth: 38, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 5, border: "1px solid #2c4b72", borderRadius: 4, background: "#101c2e" } : undefined} aria-label={open ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
      <span style={mobile ? { display: "block", width: 16, height: 1, background: "#dcecff" } : undefined} />
      <span style={mobile ? { display: "block", width: 16, height: 1, background: "#dcecff" } : undefined} />
    </button>
    <nav id="mobile-navigation" className={`navigation mobile-navigation${open ? " open" : ""}`} aria-label="Navigasi utama" inert={!open}>
      {links.map(([label, href]) => <Link className="nav-link" href={href} key={label} onClick={() => setOpen(false)}>{label}</Link>)}
      <Link className="contact-link" href={accountHref} onClick={() => setOpen(false)}>{accountLabel} <span aria-hidden="true">↗</span></Link>
    </nav>
  </>;
}
