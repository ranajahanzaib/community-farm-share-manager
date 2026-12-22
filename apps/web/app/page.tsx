"use client";
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  CalendarDays,
  Carrot,
  ChevronRight,
  ClipboardList,
  Clock,
  CookingPot,
  LayoutDashboard,
  Leaf,
  MapPin,
  Menu,
  Moon,
  PanelLeftClose,
  Settings,
  Sprout,
  Sun,
  Users,
  Wheat,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../components/ui/dialog";
import FarmOverview from "./farm-overview";
import HarvestEntrance from "./harvest-entrance";
import HarvestWorkspace from "./harvest-workspace";
import Market from "./market";
import PauseWorkspace from "./pause-workspace";
const adminNav = [
  ["Overview", LayoutDashboard],
  ["Weekly Boxes", Carrot],
  ["Produce Catalog", Leaf],
  ["Members", Users],
  ["Share Plans", ClipboardList],
  ["Share Partnerships", Users],
  ["Pickup Management", CalendarDays],
  ["Holiday Pauses", CalendarDays],
  ["Swap Activity", ArrowLeftRight],
  ["Seasons", Wheat],
  ["Reports", ClipboardList],
  ["Settings", Settings],
] as const;
const nav = [
  ["Overview", LayoutDashboard],
  ["This Week’s Box", Carrot],
  ["Swap Market", ArrowLeftRight],
  ["Split My Share", Users],
  ["Pickup Calendar", CalendarDays],
  ["My Kitchen", CookingPot],
  ["Membership", ClipboardList],
  ["Notifications", Bell],
  ["Settings", Settings],
] as const;
const produce = [
  {
    name: "Rainbow chard",
    qty: "1 bunch",
    cat: "Greens",
    img: "/greens.jpg",
    days: "Use soon",
  },
  {
    name: "Carrots",
    qty: "1 lb",
    cat: "Roots",
    img: "/carrots.jpg",
    days: "Use next",
  },
  {
    name: "Mixed harvest",
    qty: "1 bag",
    cat: "Seasonal",
    img: "/harvest.jpg",
    days: "Keeps longer",
  },
];
export default function Home() {
  const [page, P] = useState("Overview"),
    [light, L] = useState(false),
    [menu, M] = useState(false),
    [collapsed, C] = useState(false),
    [used, U] = useState<string[]>([]),
    [role, R] = useState("member"),
    [userName, N] = useState("Alex Morgan"),
    [dialog, D] = useState(""),
    [msg, S] = useState("");
  useEffect(() => {
    fetch("/api/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        if (m) {
          R(m.role);
          N(m.name);
        }
      })
      .catch(() => {});
    fetch("/api/activity")
      .then((r) => (r.ok ? r.json() : []))
      .then((v: string[]) => U(v))
      .catch(() => {});
  }, []);
  async function mark(name: string) {
    const r = await fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (r.ok) {
      U(await r.json());
      S("Kitchen inventory updated.");
    } else S("Sign in to save changes.");
  }
  function go(s: string) {
    P(s);
    M(false);
    S("");
  }
  return (
    <div
      className={
        "shell " + (light ? "light" : "") + (collapsed ? " compact" : "")
      }
    >
      <aside className={menu ? "open" : ""}>
        <div className="brand">
          <span className="mark">
            <Sprout size={26} />
          </span>
          <strong>ShareTheShare</strong>
        </div>
        <div className="farm">
          <span className="farmicon">
            <Wheat size={20} />
          </span>
          <div>
            <b>Willow Creek Farm</b>
            <small>Farm workspace</small>
          </div>
        </div>
        <div className="label">WORKSPACE</div>
        <nav>
          {(role === "admin" ? adminNav : nav).map(([n, I]) => (
            <button
              key={n}
              title={n}
              className={page === n ? "active" : ""}
              onClick={() => go(n)}
            >
              <I size={19} />
              <span>{n}</span>
              {n === "Notifications" && <em>2</em>}
            </button>
          ))}
        </nav>
        <div className="sidebottom">
          <button onClick={() => C(!collapsed)}>
            <PanelLeftClose size={18} />
            <span>Collapse sidebar</span>
          </button>
          <div className="profile">
            <span className="avatar">AM</span>
            <div>
              <b>{userName}</b>
              <small>
                {role === "admin" ? "Farm administrator" : "CSA member"}
              </small>
            </div>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            onClick={() => M(!menu)}
            aria-label="Toggle navigation"
          >
            <Menu />
          </button>
          <div className="crumb">
            {role === "admin" ? "Farm administration" : "Member workspace"}{" "}
            <ChevronRight size={15} /> <b>{page}</b>
          </div>
          <div className="tools">
            <button onClick={() => L(!light)} aria-label="Toggle theme">
              {light ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <button
              onClick={() => go("Notifications")}
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>
            <a href="/login" className="avatar" aria-label="AM – Sign in">
              AM
            </a>
          </div>
        </header>
        <div className="content">
          {page === "Overview" && role === "admin" ? (
            <FarmOverview navigate={go} />
          ) : page === "Reports" && role === "admin" ? (
            <FarmOverview navigate={go} />
          ) : page === "Overview" ? (
            <>
              <div className="eyebrow">
                <span className="dot" /> MEMBER OVERVIEW
              </div>
              <h1>Good morning, {userName.split(" ")[0]}.</h1>
              <p className="sub">
                Here’s what’s growing at Willow Creek this week.
              </p>
              <HarvestEntrance>
                <section className="hero">
                  <div className="heroInner">
                    <div className="tag">
                      <span className="dot" /> NEXT PICKUP
                    </div>
                    <h2>Your weekly harvest</h2>
                    <p>Fresh from the farm, ready for your table.</p>
                    <div className="details">
                      <span>
                        <CalendarDays size={17} /> Saturday pickup
                      </span>
                      <span>
                        <MapPin size={17} /> Riverside Market
                      </span>
                    </div>
                    <button className="primary" onClick={() => go(nav[1][0])}>
                      Explore your box <ArrowRight size={17} />
                    </button>
                  </div>
                </section>
              </HarvestEntrance>
              <div className="sectionhead">
                <div>
                  <div className="eyebrow">HARVEST PREVIEW</div>
                  <h2>Inside this week’s box</h2>
                </div>
                <button className="link" onClick={() => go(nav[1][0])}>
                  View full box <ArrowRight size={16} />
                </button>
              </div>
              <div className="produceGrid">
                {produce.map((p) => (
                  <button
                    className="produce"
                    key={p.name}
                    onClick={() => {
                      go(nav[1][0]);
                      D(p.name);
                    }}
                  >
                    <img src={p.img} alt={p.name} />
                    <div>
                      <b>{p.name}</b>
                      <small>
                        {p.qty} · {p.cat}
                      </small>
                    </div>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
              <div className="lower">
                <section className="panel">
                  <div className="eyebrow">KITCHEN PLANNER</div>
                  <h2>Use it first</h2>
                  {produce.map((p) => (
                    <div className="row" key={p.name}>
                      <Leaf size={18} />
                      <b>{p.name}</b>
                      <small>{used.includes(p.name) ? "Used" : p.days}</small>
                    </div>
                  ))}
                  <button className="link" onClick={() => go("My Kitchen")}>
                    Open my kitchen <ArrowRight size={16} />
                  </button>
                </section>
                <section className="panel">
                  <div className="eyebrow">FARM NOTES</div>
                  <h2>From the field</h2>
                  <p>
                    Our growers are bringing a colorful mix of greens and roots
                    to this week’s harvest.
                  </p>
                  <button
                    className="link"
                    onClick={() => go("This Week’s Box")}
                  >
                    See harvest details <ArrowRight size={16} />
                  </button>
                </section>
              </div>
            </>
          ) : (
            <>
              <div className="eyebrow">WILLOW CREEK FARM</div>
              <h1>{page}</h1>
              <p className="sub">Your {page.toLowerCase()} workspace.</p>
              {(page === "Weekly Boxes" || page === "Pickup Management") && (
                <HarvestWorkspace
                  admin={role === "admin"}
                  calendar={page === "Pickup Management"}
                />
              )}
              {page === "Holiday Pauses" && role === "admin" && (
                <PauseWorkspace />
              )}
              {(page === nav[1][0] || page === "My Kitchen") && (
                <div className="panel">
                  {produce.map((p) => (
                    <div className="row" key={p.name}>
                      <img className="thumb" src={p.img} alt="" />
                      <b>{p.name}</b>
                      <small>{p.qty}</small>
                      <button className="link" onClick={() => D(p.name)}>
                        Details
                      </button>
                      {page === "My Kitchen" && (
                        <button
                          className="primary"
                          onClick={() => mark(p.name)}
                          disabled={used.includes(p.name)}
                        >
                          {used.includes(p.name) ? "Used" : "Mark used"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {page === "Settings" && (
                <div className="panel">
                  <button className="primary" onClick={() => L(!light)}>
                    Switch theme
                  </button>
                </div>
              )}
              {page === "Pickup Calendar" && (
                <div className="panel">
                  <CalendarDays /> Saturday · Riverside Market{" "}
                  <Clock size={18} />
                </div>
              )}
              {page === "Membership" && (
                <div className="panel">Willow Creek Farm · Full share</div>
              )}
              {page === "Notifications" && (
                <div className="panel">
                  Your weekly harvest preview is ready.
                </div>
              )}
              {page === "Swap Market" && <Market />}
              {page === "Split My Share" && (
                <div className="panel">
                  <p>Sign in to access your farm workspace.</p>
                  <a className="primary" href="/login">
                    Sign in
                  </a>
                </div>
              )}
            </>
          )}
          {msg && <p role="status">{msg}</p>}
        </div>
      </main>
      <Dialog
        open={!!dialog}
        onOpenChange={(open) => {
          if (!open) D("");
        }}
      >
        <DialogContent className="harvest-dialog">
          <DialogTitle>{dialog}</DialogTitle>
          <DialogDescription>
            Keep refrigerated. Freshness varies with storage and condition.
          </DialogDescription>
          <button className="primary" onClick={() => D("")}>
            Close
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
