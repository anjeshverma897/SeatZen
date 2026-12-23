
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  TrainFront,
  LayoutDashboard,
  Ticket,
  Search,
  Utensils,
  BedDouble,
  Armchair,
  Luggage,
  MapPin,
  UserRound,
  LogOut,
  Bell,
  CalendarDays,
  Clock,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
  Coffee,
  ShieldCheck,
  Headphones,
  Wallet,
  CircleHelp,
  Sparkles,
  Map,
  Settings,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const services = [
  {
    title: "Food on Train",
    description: "Order fresh meals during your train journey.",
    icon: Utensils,
    color: "bg-orange-100 text-orange-600",
    tag: "Popular",
  },
  {
    title: "Retiring Rooms",
    description: "Book comfortable rooms at railway stations.",
    icon: BedDouble,
    color: "bg-blue-100 text-blue-600",
    tag: "Stay",
  },
  {
    title: "Station Lounge",
    description: "Relax in premium station waiting lounges.",
    icon: Armchair,
    color: "bg-purple-100 text-purple-600",
    tag: "Comfort",
  },
  {
    title: "Luggage Services",
    description: "Explore luggage and parcel assistance.",
    icon: Luggage,
    color: "bg-green-100 text-green-600",
    tag: "Useful",
  },
  {
    title: "Station Facilities",
    description: "Find washrooms, ATMs and other facilities.",
    icon: MapPin,
    color: "bg-pink-100 text-pink-600",
    tag: "Explore",
  },
  {
    title: "Travel Assistance",
    description: "Get help and useful travel information.",
    icon: Headphones,
    color: "bg-cyan-100 text-cyan-600",
    tag: "Support",
  },
];

const stats = [
  {
    title: "Total Bookings",
    value: "0",
    subtitle: "Your journey history",
    icon: Ticket,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Upcoming Trips",
    value: "0",
    subtitle: "Your next adventures",
    icon: TrainFront,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Food Orders",
    value: "0",
    subtitle: "Meals ordered",
    icon: Utensils,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Saved Trips",
    value: "0",
    subtitle: "Your favourite routes",
    icon: MapPin,
    color: "bg-green-100 text-green-600",
  },
];

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const firstName = user?.name?.split(" ")[0] || "Traveler";

  const showService = (title, description, icon) => {
    setSelectedService({ title, description, icon });
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "My Bookings", icon: Ticket },
    { label: "Search Trains", icon: Search },
    { label: "Food on Train", icon: Utensils },
    { label: "Retiring Rooms", icon: BedDouble },
    { label: "Station Lounge", icon: Armchair },
    { label: "Luggage Services", icon: Luggage },
    { label: "Station Facilities", icon: MapPin },
    { label: "Travel Assistance", icon: Headphones },
    { label: "My Profile", icon: UserRound },
    { label: "Settings", icon: Settings },
    { label: "Help & Support", icon: CircleHelp },
  ];

  const handleMenuClick = (label) => {
    setMenuOpen(false);

    if (label === "Dashboard") return;

    if (label === "Search Trains") {
      navigate("/");
      return;
    }

    if (label === "My Bookings") {
      showService(
        "My Bookings",
        "Your confirmed and previous train bookings will appear here when the booking module is connected.",
        Ticket
      );
      return;
    }

    if (label === "My Profile") {
      showService(
        "My Profile",
        `Account email: ${user?.email || "Not available"}`,
        UserRound
      );
      return;
    }

    if (label === "Settings") {
      showService(
        "Settings",
        "Manage your SeatZen account preferences and settings.",
        Settings
      );
      return;
    }

    if (label === "Help & Support") {
      showService(
        "Help & Support",
        "Get assistance with your SeatZen travel experience.",
        CircleHelp
      );
      return;
    }

    const service = services.find((item) => item.title === label);

    if (service) {
      showService(service.title, service.description, service.icon);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F3F6FA] text-[#102A43]">

      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex min-h-[82px] w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">

          {/* LOGO */}
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
              <TrainFront size={27} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                SeatZen
              </h1>
              <p className="text-[9px] font-semibold tracking-[3px] text-slate-500 sm:text-[10px]">
                TRAVEL SMARTER
              </p>
            </div>
          </Link>

          {/* PAGE TITLE */}
          <div className="hidden sm:block">
            <p className="text-xs text-slate-400">Your travel space</p>
            <h2 className="text-lg font-bold">Dashboard</h2>
          </div>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-3 sm:gap-5">

            <button
              onClick={() =>
                showService(
                  "Notifications",
                  "You currently have no new notifications.",
                  Bell
                )
              }
              className="relative rounded-full border border-slate-200 p-3 text-slate-600 transition hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell size={20} />
            </button>

            {/* USER PROFILE */}
            <div className="hidden items-center gap-3 md:flex">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {firstName.charAt(0).toUpperCase()}
              </div>

              <div>
                <p className="text-sm font-semibold">
                  {user?.name || "Traveler"}
                </p>
                <p className="text-xs text-slate-500">
                  Passenger Account
                </p>
              </div>
            </div>

            {/* HAMBURGER MENU */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`flex h-12 w-12 items-center justify-center rounded-xl border transition ${
                  menuOpen
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-[#102A43] hover:bg-slate-100"
                }`}
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={23} /> : <Menu size={23} />}
              </button>

              {/* DROPDOWN MENU */}
              {menuOpen && (
                <>
                  <button
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation menu"
                  />

                  <div className="absolute right-0 top-[62px] z-50 max-h-[75vh] w-[min(330px,calc(100vw-32px))] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">

                    {/* MENU PROFILE */}
                    <div className="mb-3 flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                        {firstName.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {user?.name || "Traveler"}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {user?.email || "Passenger Account"}
                        </p>
                      </div>
                    </div>

                    <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
                      Navigation
                    </p>

                    <div className="flex flex-col gap-1">
                      {menuItems.map((item, index) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.label}
                            onClick={() => handleMenuClick(item.label)}
                            className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                              index === 0
                                ? "bg-blue-50 text-blue-700"
                                : "text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <Icon size={19} className="shrink-0" />
                            <span>{item.label}</span>
                            <ChevronRight size={16} className="ml-auto text-slate-400" />
                          </button>
                        );
                      })}
                    </div>

                    <div className="my-3 border-t border-slate-100" />

                    <button
                      onClick={handleLogout}
                      className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={19} />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN DASHBOARD */}
      <main className="
  mx-auto flex w-full max-w-[1600px] flex-col
  gap-8
  px-4 py-6
  sm:gap-9 sm:px-6 sm:py-8
  md:px-8
  lg:gap-10 lg:px-10 lg:py-10
  2xl:px-14 2xl:py-12
">

        {/* WELCOME BANNER */}
        <section className="relative flex min-h-[230px] items-center overflow-hidden rounded-3xl bg-gradient-to-r from-[#102A43] via-[#17466B] to-[#2563EB] p-7 text-white shadow-lg sm:p-10">

          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs">
              <Sparkles size={15} />
              Your journey starts here
            </div>

            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-blue-100 sm:text-base">
              Plan your next journey, manage your bookings and discover useful railway services.
            </p>

            <button
              onClick={() => navigate("/")}
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3 font-semibold text-[#102A43] transition hover:bg-blue-50"
            >
              <Search size={19} />
              Search Trains
              <ArrowRight size={18} />
            </button>
          </div>

          <TrainFront
            size={220}
            strokeWidth={0.8}
            className="absolute bottom-[-35px] right-8 hidden text-white/10 sm:block"
          />

          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
        </section>

        {/* STATISTICS */}
        <section className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="flex min-h-[145px] min-w-0 items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">{stat.title}</p>
                  <h3 className="mt-3 text-3xl font-bold">{stat.value}</h3>
                  <p className="mt-2 text-xs text-slate-400">{stat.subtitle}</p>
                </div>

                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${stat.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            );
          })}
        </section>

        {/* QUICK ACTIONS */}
        <section className="flex flex-col gap-5">
          <div>
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <p className="mt-2 text-sm text-slate-500">
              Your important travel tools.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Search Trains", icon: Search },
              { label: "PNR Status", icon: Ticket },
              { label: "Live Train Status", icon: Map },
              { label: "My Profile", icon: UserRound },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  onClick={() => {
                    if (item.label === "Search Trains") {
                      navigate("/");
                    } else {
                      showService(
                        item.label,
                        `${item.label} will be available here when connected.`,
                        Icon
                      );
                    }
                  }}
                  className="flex min-h-[85px] min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={23} />
                  </div>

                  <span className="text-sm font-semibold">{item.label}</span>
                  <ChevronRight size={18} className="ml-auto shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </section>

        {/* TRAVEL SERVICES */}
        <section className="flex flex-col gap-5">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
              <Sparkles size={15} />
              More than just tickets
            </p>

            <h2 className="text-xl font-bold">Travel Services</h2>

            <p className="mt-2 text-sm text-slate-500">
              Make your railway journey more comfortable.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[30px] md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <button
                  key={service.title}
                  onClick={() =>
                    showService(service.title, service.description, Icon)
                  }
                  className="flex min-h-[220px] min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${service.color}`}>
                      <Icon size={26} />
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-500">
                      {service.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold">{service.title}</h3>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    {service.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-blue-600">
                    Explore service
                    <ChevronRight size={18} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* JOURNEY AND TIPS */}
        <section className="grid grid-cols-1 gap-[30px] xl:grid-cols-3">

          {/* UPCOMING JOURNEY */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 xl:col-span-2">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Upcoming Journey</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Your next railway adventure
                </p>
              </div>
              <CalendarDays size={25} className="text-blue-600" />
            </div>

            <div className="flex min-h-[230px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-7 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <TrainFront size={30} />
              </div>

              <h3 className="text-lg font-bold">No upcoming journeys</h3>

              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
                Your confirmed train bookings will appear here. Start planning your next trip!
              </p>

              <button
                onClick={() => navigate("/")}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102A43] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Find a Train
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          {/* TRAVEL TIPS */}
          <div className="flex flex-col rounded-2xl bg-gradient-to-br from-[#102A43] to-[#1E4970] p-7 text-white">
            <div className="mb-7 flex items-center gap-3">
              <ShieldCheck size={24} className="text-blue-300" />
              <h2 className="text-xl font-bold">Travel Tips</h2>
            </div>

            <div className="flex flex-col gap-7">
              {[
                {
                  icon: Clock,
                  title: "Arrive early",
                  text: "Reach your station before departure.",
                },
                {
                  icon: Ticket,
                  title: "Keep ticket ready",
                  text: "Keep your booking details accessible.",
                },
                {
                  icon: Coffee,
                  title: "Plan your meals",
                  text: "Explore food options before travelling.",
                },
                {
                  icon: Wallet,
                  title: "Travel prepared",
                  text: "Keep your payment options ready.",
                },
              ].map((tip) => {
                const Icon = tip.icon;

                return (
                  <div key={tip.title} className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-200">
                      <Icon size={20} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">{tip.title}</h3>
                      <p className="mt-2 text-xs leading-5 text-blue-100/70">
                        {tip.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-7 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} SeatZen. All rights reserved.</p>
          <p>Made for smarter and comfortable journeys.</p>
        </footer>

      </main>

      {/* SERVICE MODAL */}
      {selectedService && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071B36]/60 p-4"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                {(() => {
                  const Icon = selectedService.icon;
                  return <Icon size={27} />;
                })()}
              </div>

              <button
                onClick={() => setSelectedService(null)}
                className="rounded-full p-2 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <h2 className="text-2xl font-bold">
              {selectedService.title}
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              {selectedService.description}
            </p>

            <div className="mt-7 rounded-xl bg-blue-50 p-5">
              <h3 className="text-sm font-semibold text-blue-900">
                Coming to SeatZen
              </h3>
              <p className="mt-2 text-xs leading-6 text-blue-700">
                This is currently a preview. Booking, availability and payment features will be connected in the next development phase.
              </p>
            </div>

            <button
              onClick={() => setSelectedService(null)}
              className="mt-7 w-full rounded-xl bg-[#102A43] py-3.5 font-semibold text-white hover:bg-blue-800"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;
